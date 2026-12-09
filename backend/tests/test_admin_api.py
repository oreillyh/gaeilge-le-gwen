import json

import app as app_module
from conftest import SAMPLE_TOPIC


# ----- login -----

def test_login_returns_a_token_that_is_not_the_password(client):
    response = client.post('/api/admin/login', json={'password': 'correct horse'})
    assert response.status_code == 200
    body = response.get_json()
    assert body['success'] is True
    assert body['token'] and 'correct horse' not in body['token']
    assert body['expires_in'] == 3600


def test_login_rejects_wrong_or_missing_password(client):
    assert client.post('/api/admin/login', json={'password': 'wrong'}).status_code == 401
    assert client.post('/api/admin/login', json={}).status_code == 401
    assert client.post('/api/admin/login', data='not json').status_code == 401


def test_login_is_refused_when_no_password_is_configured(client, monkeypatch):
    monkeypatch.setitem(app_module.app.config, 'ADMIN_PASSWORD', '')
    response = client.post('/api/admin/login', json={'password': ''})
    assert response.status_code == 503


# ----- tokens -----

def test_admin_routes_need_a_valid_token(client, auth_headers):
    assert client.get('/api/admin/topics').status_code == 401
    assert client.get('/api/admin/topics', headers={'Authorization': 'Bearer nonsense'}).status_code == 401
    # The old scheme (password as the token) no longer works
    assert client.get('/api/admin/topics', headers={'Authorization': 'Bearer correct horse'}).status_code == 401
    assert client.get('/api/admin/topics', headers=auth_headers).status_code == 200


def test_tokens_expire(client, auth_headers, monkeypatch):
    monkeypatch.setitem(app_module.app.config, 'TOKEN_MAX_AGE_SECONDS', -1)
    assert client.get('/api/admin/topics', headers=auth_headers).status_code == 401


def test_tokens_from_another_secret_are_rejected(client, auth_headers, monkeypatch):
    monkeypatch.setitem(app_module.app.config, 'SECRET_KEY', 'a-different-secret')
    assert client.get('/api/admin/topics', headers=auth_headers).status_code == 401


# ----- topics -----

def _saved(path):
    return json.loads(path.read_text(encoding='utf-8'))


def test_create_assigns_the_next_id_and_writes_both_files(client, auth_headers, content_files):
    backend_file, frontend_file = content_files
    response = client.post('/api/admin/topics', json={**SAMPLE_TOPIC, 'topic_name': 'Slán'}, headers=auth_headers)
    assert response.status_code == 201
    assert response.get_json()['topic']['topic_id'] == 2
    for path in (backend_file, frontend_file):
        saved = _saved(path)
        assert [t['topic_id'] for t in saved['topics']] == [1, 2]
        assert saved['total_topics'] == 2


def test_create_rejects_an_invalid_topic(client, auth_headers, content_files):
    backend_file, _ = content_files
    response = client.post('/api/admin/topics', json={'topic_name': 'Missing fields'}, headers=auth_headers)
    assert response.status_code == 400
    body = response.get_json()
    assert body['error'] == 'Invalid topic'
    assert any(d['loc'] == ['core_phrases'] for d in body['details'])
    assert len(_saved(backend_file)['topics']) == 1


def test_update_keeps_the_id_from_the_url(client, auth_headers, content_files):
    backend_file, _ = content_files
    body = {**SAMPLE_TOPIC, 'topic_id': 99, 'topic_name': 'Dia daoibh'}
    response = client.put('/api/admin/topics/1', json=body, headers=auth_headers)
    assert response.status_code == 200
    saved = _saved(backend_file)['topics'][0]
    assert saved['topic_id'] == 1 and saved['topic_name'] == 'Dia daoibh'


def test_update_and_delete_of_unknown_topic_is_404(client, auth_headers):
    assert client.put('/api/admin/topics/42', json=SAMPLE_TOPIC, headers=auth_headers).status_code == 404
    assert client.delete('/api/admin/topics/42', headers=auth_headers).status_code == 404


def test_delete_removes_the_topic(client, auth_headers, content_files):
    backend_file, _ = content_files
    assert client.delete('/api/admin/topics/1', headers=auth_headers).status_code == 200
    saved = _saved(backend_file)
    assert saved['topics'] == [] and saved['total_topics'] == 0


# ----- CORS -----

def test_cors_allows_only_the_admin_frontend(client):
    allowed = client.get('/api/health', headers={'Origin': 'http://localhost:3000'})
    assert allowed.headers.get('Access-Control-Allow-Origin') == 'http://localhost:3000'
    other = client.get('/api/health', headers={'Origin': 'https://evil.example'})
    assert 'Access-Control-Allow-Origin' not in other.headers
