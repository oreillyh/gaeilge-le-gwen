import json
import os
import sys

import pytest

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import app as app_module  # noqa: E402

SAMPLE_TOPIC = {
    'topic_name': 'Dia duit',
    'topic_desc': 'Greetings',
    'core_phrases': [{'irish': 'Dia duit', 'english': 'Hello', 'pronunciation_tip': 'dee-ah gwit'}],
    'vocabulary': [{'irish': 'slán', 'english': 'goodbye', 'pronunciation': 'slawn'}],
    'grammar_rule': {'title': 'Greetings', 'explanation': 'Say hello.', 'examples': ['Dia duit']},
    'pronunciation_notes': ['dh is silent'],
    'mini_task': {'instruction': 'Greet someone', 'prompts': ['Say hello']},
}


@pytest.fixture
def content_files(tmp_path):
    backend_file = tmp_path / 'backend_topics.json'
    frontend_file = tmp_path / 'frontend_topics.json'
    course = {'course_name': 'Test', 'total_topics': 1, 'topics': [{'topic_id': 1, **SAMPLE_TOPIC}]}
    backend_file.write_text(json.dumps(course), encoding='utf-8')
    return backend_file, frontend_file


@pytest.fixture
def client(content_files, monkeypatch):
    backend_file, frontend_file = content_files
    flask_app = app_module.app
    monkeypatch.setitem(flask_app.config, 'CONTENT_FILE', str(backend_file))
    monkeypatch.setitem(flask_app.config, 'FRONTEND_CONTENT_FILE', str(frontend_file))
    monkeypatch.setitem(flask_app.config, 'ADMIN_PASSWORD', 'correct horse')
    monkeypatch.setitem(flask_app.config, 'SECRET_KEY', 'test-secret')
    monkeypatch.setitem(flask_app.config, 'TOKEN_MAX_AGE_SECONDS', 3600)
    flask_app.config['TESTING'] = True
    return flask_app.test_client()


@pytest.fixture
def auth_headers(client):
    token = client.post('/api/admin/login', json={'password': 'correct horse'}).get_json()['token']
    return {'Authorization': f'Bearer {token}'}
