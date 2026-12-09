"""Shared AI client used for drafting and refining course content.

Two providers are supported, chosen with AI_PROVIDER in backend/.env:
  - anthropic (default): Claude via the Anthropic API (needs ANTHROPIC_API_KEY)
  - ergo: Amazon Ergo via Amazon Bedrock (uses your AWS credentials, e.g. AWS_PROFILE)

Used only by the admin API and the offline generation scripts - learners never
interact with the model.
"""
import os
from types import SimpleNamespace

import anthropic
from dotenv import load_dotenv
from pydantic import BaseModel, ValidationError

# Load environment variables (AI_PROVIDER, ANTHROPIC_API_KEY, optional CLAUDE_MODEL / ERGO_* settings)
load_dotenv()

PROVIDER = os.getenv('AI_PROVIDER', 'anthropic').strip().lower()
if PROVIDER not in ('anthropic', 'ergo'):
    raise RuntimeError(f"AI_PROVIDER must be 'anthropic' or 'ergo', not '{PROVIDER}'")

MODEL = os.getenv('CLAUDE_MODEL', 'claude-opus-5')

# Ergo is only offered through a cross-Region inference profile; from eu-west-1 that is the global one
ERGO_MODEL = os.getenv('ERGO_MODEL_ID', 'global.amazon.ergo-1.0')
ERGO_REGION = os.getenv('ERGO_REGION', 'eu-west-1')

MAX_TOKENS = 16000

# Reads ANTHROPIC_API_KEY from the environment
client = anthropic.Anthropic()

# If Claude declines a request, the API retries it on a fallback model automatically
FALLBACK_OPTIONS = {
    'betas': ['server-side-fallback-2026-07-01'],
    'fallbacks': 'default',
}


# ============= TOPIC SCHEMA =============

class CorePhrase(BaseModel):
    irish: str
    english: str
    pronunciation_tip: str


class VocabularyItem(BaseModel):
    irish: str
    english: str
    pronunciation: str


class GrammarRule(BaseModel):
    title: str
    explanation: str
    examples: list[str]


class MiniTask(BaseModel):
    instruction: str
    prompts: list[str]


class Topic(BaseModel):
    topic_name: str
    topic_desc: str
    core_phrases: list[CorePhrase]
    vocabulary: list[VocabularyItem]
    grammar_rule: GrammarRule
    pronunciation_notes: list[str]
    mini_task: MiniTask


# ============= HELPERS =============

def _require_api_key():
    if not client.api_key and not client.auth_token:
        raise RuntimeError('ANTHROPIC_API_KEY is not set - add it to backend/.env')


def generate_topic(system_prompt, user_prompt):
    """Ask the model for a complete topic; returns a dict matching the Topic schema."""
    if PROVIDER == 'ergo':
        return _ergo_generate_topic(system_prompt, user_prompt)

    _require_api_key()
    response = client.beta.messages.parse(
        model=MODEL,
        max_tokens=16000,
        system=system_prompt,
        messages=[{'role': 'user', 'content': user_prompt}],
        output_format=Topic,
        **FALLBACK_OPTIONS,
    )

    if response.stop_reason == 'refusal':
        raise RuntimeError('Claude declined to generate this topic')
    if response.parsed_output is None:
        raise RuntimeError(f'Claude did not return a complete topic (stop reason: {response.stop_reason})')

    return response.parsed_output.model_dump()


def chat(system_prompt, user_message):
    """Send one message to the model; returns (reply_text, usage)."""
    if PROVIDER == 'ergo':
        return _ergo_chat(system_prompt, user_message)

    _require_api_key()
    response = client.beta.messages.create(
        model=MODEL,
        max_tokens=16000,
        system=system_prompt,
        messages=[{'role': 'user', 'content': user_message}],
        **FALLBACK_OPTIONS,
    )

    if response.stop_reason == 'refusal':
        raise RuntimeError('Claude declined to respond to this message')

    reply = ''.join(block.text for block in response.content if block.type == 'text')
    return reply, response.usage


# ============= AMAZON ERGO (BEDROCK) =============

_bedrock = None


def _bedrock_client():
    """Create the Bedrock runtime client on first use, so the Anthropic path never needs boto3."""
    global _bedrock
    if _bedrock is None:
        import boto3
        from botocore.config import Config
        _bedrock = boto3.client(
            'bedrock-runtime',
            region_name=ERGO_REGION,
            config=Config(retries={'max_attempts': 5, 'mode': 'adaptive'}),
        )
    return _bedrock


def _ergo_converse(**kwargs):
    """Call Bedrock Converse, turning AWS errors into RuntimeError for the API layer."""
    from botocore.exceptions import BotoCoreError, ClientError
    try:
        return _bedrock_client().converse(modelId=ERGO_MODEL, **kwargs)
    except ClientError as e:
        err = e.response.get('Error', {})
        raise RuntimeError(f"Amazon Ergo request failed ({err.get('Code')}): {err.get('Message')}") from e
    except BotoCoreError as e:
        raise RuntimeError(f'Amazon Ergo request failed: {e}') from e


def _ergo_usage(response):
    """Match the attribute names of Anthropic's usage object, which app.py reads."""
    usage = response.get('usage', {})
    return SimpleNamespace(input_tokens=usage.get('inputTokens', 0),
                           output_tokens=usage.get('outputTokens', 0))


def _ergo_check_stop(response):
    # Ergo reasons before it answers, and that reasoning counts toward maxTokens
    if response.get('stopReason') == 'max_tokens':
        raise RuntimeError('Amazon Ergo ran out of output tokens before finishing its answer')


def _ergo_chat(system_prompt, user_message):
    response = _ergo_converse(
        system=[{'text': system_prompt}],
        messages=[{'role': 'user', 'content': [{'text': user_message}]}],
        inferenceConfig={'maxTokens': MAX_TOKENS},
    )
    _ergo_check_stop(response)

    # Skip reasoning blocks; only text blocks are the answer
    content = response['output']['message']['content']
    reply = ''.join(block['text'] for block in content if 'text' in block)
    return reply, _ergo_usage(response)


def _ergo_generate_topic(system_prompt, user_prompt):
    # Forcing a tool call makes Ergo return the topic as JSON matching the schema
    response = _ergo_converse(
        system=[{'text': system_prompt}],
        messages=[{'role': 'user', 'content': [{'text': user_prompt}]}],
        toolConfig={
            'tools': [{'toolSpec': {
                'name': 'save_topic',
                'description': 'Save the complete Irish language topic.',
                'inputSchema': {'json': Topic.model_json_schema()},
            }}],
            'toolChoice': {'tool': {'name': 'save_topic'}},
        },
        inferenceConfig={'maxTokens': MAX_TOKENS},
    )
    _ergo_check_stop(response)

    content = response['output']['message']['content']
    tool_input = next((block['toolUse']['input'] for block in content if 'toolUse' in block), None)
    if tool_input is None:
        raise RuntimeError(f"Amazon Ergo did not return a topic (stop reason: {response.get('stopReason')})")

    try:
        return Topic.model_validate(tool_input).model_dump()
    except ValidationError as e:
        raise RuntimeError(f'Amazon Ergo returned a topic that does not match the schema: {e}') from e
