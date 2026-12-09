from flask import Flask, request, jsonify
from flask_cors import CORS
import hmac
import os
import json
import secrets
from dotenv import load_dotenv
from functools import wraps

import anthropic
from itsdangerous import BadSignature, SignatureExpired, URLSafeTimedSerializer
from pydantic import ValidationError

import claude_client

# Load environment variables
load_dotenv()

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

app = Flask(__name__)
app.config.update(
    # Content lives next to this file, whatever directory the server is started from
    CONTENT_FILE=os.getenv('CONTENT_FILE', os.path.join(BASE_DIR, 'generated_content', 'all_topics.json')),
    FRONTEND_CONTENT_FILE=os.getenv(
        'FRONTEND_CONTENT_FILE',
        os.path.join(BASE_DIR, '..', 'frontend', 'src', 'data', 'all_topics.json'),
    ),
    # No default password: login is refused until ADMIN_PASSWORD is set
    ADMIN_PASSWORD=os.getenv('ADMIN_PASSWORD', ''),
    # Signs login tokens. Without ADMIN_TOKEN_SECRET a random one is used,
    # so restarting the server signs everyone out.
    SECRET_KEY=os.getenv('ADMIN_TOKEN_SECRET') or secrets.token_hex(32),
    TOKEN_MAX_AGE_SECONDS=int(os.getenv('ADMIN_TOKEN_MAX_AGE_SECONDS', str(12 * 60 * 60))),
)

# Only the admin frontend may call this API from a browser
ALLOWED_ORIGINS = [o.strip() for o in os.getenv('ALLOWED_ORIGINS', 'http://localhost:3000').split(',') if o.strip()]
CORS(app, origins=ALLOWED_ORIGINS)

EMPTY_COURSE = {"course_name": "Gaeilge le Gwen - Beginner Course", "total_topics": 0, "topics": []}


# ============= AUTH =============

def _token_serializer():
    return URLSafeTimedSerializer(app.config['SECRET_KEY'], salt='gaeilge-le-gwen-admin')


def issue_token():
    return _token_serializer().dumps({'role': 'admin'})


def token_is_valid(token):
    try:
        data = _token_serializer().loads(token, max_age=app.config['TOKEN_MAX_AGE_SECONDS'])
    except (SignatureExpired, BadSignature):
        return False
    return isinstance(data, dict) and data.get('role') == 'admin'


def require_auth(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        auth_header = request.headers.get('Authorization', '')
        scheme, _, token = auth_header.partition(' ')
        if scheme != 'Bearer' or not token or not token_is_valid(token):
            return jsonify({'error': 'Your session has expired. Please log in again.'}), 401
        return f(*args, **kwargs)
    return decorated_function


# ============= CONTENT =============

def load_all_topics():
    try:
        with open(app.config['CONTENT_FILE'], 'r', encoding='utf-8') as f:
            return json.load(f)
    except FileNotFoundError:
        return dict(EMPTY_COURSE, topics=[])


def save_all_topics(data):
    data['total_topics'] = len(data['topics'])
    # Write the backend copy and the copy the frontend bundles
    for path in (app.config['CONTENT_FILE'], app.config['FRONTEND_CONTENT_FILE']):
        with open(path, 'w', encoding='utf-8') as f:
            json.dump(data, f, indent=2, ensure_ascii=False)
            f.write('\n')


def validate_topic(body):
    """Check a topic against the shared Topic schema; returns (topic_dict, error_response)."""
    if not isinstance(body, dict):
        return None, (jsonify({'error': 'Request body must be a JSON object'}), 400)
    try:
        topic = claude_client.Topic.model_validate(body)
    except ValidationError as e:
        details = json.loads(e.json(include_url=False))
        return None, (jsonify({'error': 'Invalid topic', 'details': details}), 400)
    return topic.model_dump(), None


# ============= PUBLIC ENDPOINTS =============

@app.route('/api/topics', methods=['GET'])
def get_topics():
    """Get all topics"""
    return jsonify(load_all_topics())


@app.route('/api/topics/<int:topic_id>', methods=['GET'])
def get_topic(topic_id):
    """Get a specific topic"""
    data = load_all_topics()
    topic = next((t for t in data['topics'] if t['topic_id'] == topic_id), None)
    if topic:
        return jsonify(topic)
    return jsonify({'error': 'Topic not found'}), 404


# ============= ADMIN ENDPOINTS =============

@app.route('/api/admin/login', methods=['POST'])
def admin_login():
    """Admin login: returns a signed token that expires, never the password"""
    expected = app.config['ADMIN_PASSWORD']
    if not expected:
        return jsonify({'error': 'Admin login is not set up: add ADMIN_PASSWORD to backend/.env'}), 503

    password = (request.get_json(silent=True) or {}).get('password')
    if isinstance(password, str) and hmac.compare_digest(password.encode(), expected.encode()):
        return jsonify({
            'success': True,
            'token': issue_token(),
            'expires_in': app.config['TOKEN_MAX_AGE_SECONDS'],
        })
    return jsonify({'error': 'Invalid password'}), 401


@app.route('/api/admin/topics', methods=['GET'])
@require_auth
def admin_get_topics():
    """Admin: Get all topics with full details"""
    return jsonify(load_all_topics())


@app.route('/api/admin/topics', methods=['POST'])
@require_auth
def admin_create_topic():
    """Admin: Create a new topic"""
    topic, error = validate_topic(request.get_json(silent=True))
    if error:
        return error

    data = load_all_topics()
    max_id = max((t['topic_id'] for t in data['topics']), default=0)
    new_topic = {'topic_id': max_id + 1, **topic}
    data['topics'].append(new_topic)
    save_all_topics(data)

    return jsonify({'success': True, 'topic': new_topic}), 201


@app.route('/api/admin/topics/<int:topic_id>', methods=['PUT'])
@require_auth
def admin_update_topic(topic_id):
    """Admin: Update an existing topic (its id comes from the URL)"""
    topic, error = validate_topic(request.get_json(silent=True))
    if error:
        return error

    data = load_all_topics()
    for i, existing in enumerate(data['topics']):
        if existing['topic_id'] == topic_id:
            updated = {'topic_id': topic_id, **topic}
            data['topics'][i] = updated
            save_all_topics(data)
            return jsonify({'success': True, 'topic': updated})

    return jsonify({'error': 'Topic not found'}), 404


@app.route('/api/admin/topics/<int:topic_id>', methods=['DELETE'])
@require_auth
def admin_delete_topic(topic_id):
    """Admin: Delete a topic"""
    data = load_all_topics()
    remaining = [t for t in data['topics'] if t['topic_id'] != topic_id]
    if len(remaining) == len(data['topics']):
        return jsonify({'error': 'Topic not found'}), 404

    data['topics'] = remaining
    save_all_topics(data)
    return jsonify({'success': True})

# ============= AI CHAT ENDPOINTS =============

@app.route('/api/admin/ai/chat', methods=['POST'])
@require_auth
def ai_chat():
    """Admin: Chat with AI for content generation"""
    user_message = request.json.get('message')
    context = request.json.get('context', '')
    
    system_prompt = """You are an expert Irish language teacher and curriculum designer.
You help create structured lesson content for beginner Irish learners.
When asked to create or modify content, respond with valid JSON that follows this structure:
{
  "topic_id": number,
  "topic_name": "Irish name",
  "topic_desc": "English description",
  "core_phrases": [{"irish": "", "english": "", "pronunciation_tip": ""}],
  "vocabulary": [{"irish": "", "english": "", "pronunciation": ""}],
  "grammar_rule": {"title": "", "explanation": "", "examples": []},
  "pronunciation_notes": [],
  "mini_task": {"instruction": "", "prompts": []}
}

Be helpful, accurate with Irish grammar, and provide structured responses."""

    # Claude conversations must start with a user turn, so earlier chat is passed inline
    if context:
        user_message = f"Our conversation so far:\n\n{context}\n\n---\n\n{user_message}"

    try:
        ai_response, usage = claude_client.chat(system_prompt, user_message)
    except (RuntimeError, anthropic.APIError) as e:
        return jsonify({'error': str(e)}), 502

    return jsonify({
        'response': ai_response,
        'usage': {
            'prompt_tokens': usage.input_tokens,
            'completion_tokens': usage.output_tokens,
            'total_tokens': usage.input_tokens + usage.output_tokens
        }
    })

@app.route('/api/admin/ai/generate-topic', methods=['POST'])
@require_auth
def ai_generate_topic():
    """Admin: Generate complete topic content using AI"""
    topic_request = request.json.get('request')
    
    system_prompt = """You are an expert Irish language teacher and curriculum designer.
Generate complete lesson content for beginner Irish learners in JSON format."""

    user_prompt = f"""Create a complete Irish language topic with the following details:

{topic_request}

Include:
- topic_name: the Irish name for the topic; topic_desc: an English description
- 6-10 core phrases with English translations and phonetic pronunciation tips
- 10-15 vocabulary items with meanings and pronunciation guides
- One grammar rule with a clear explanation and 3 examples
- 3 pronunciation notes
- A mini task with an instruction and 3 prompts"""

    try:
        topic_content = claude_client.generate_topic(system_prompt, user_prompt)
    except (RuntimeError, anthropic.APIError) as e:
        return jsonify({'error': str(e)}), 502

    return jsonify({
        'success': True,
        'topic': topic_content
    })

# ============= HEALTH CHECK =============

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({'status': 'healthy', 'service': 'Gaeilge le Gwen API'})

if __name__ == '__main__':
    app.run(debug=True, port=5001)
