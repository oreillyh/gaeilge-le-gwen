import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router';
import type { Topic } from '../../content/schema';
import api, { ApiError } from '../../services/api';
import { Button, ButtonLink } from '../ui/Button';
import { Card } from '../ui/Card';
import { DocumentTitle } from '../ui/DocumentTitle';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { TextField } from '../ui/Field';
import { PageHeader } from '../ui/PageHeader';

function matches(topic: Topic, query: string): boolean {
  const q = query.trim().toLocaleLowerCase();
  if (!q) return true;
  return (
    String(topic.topic_id) === q ||
    topic.topic_name.toLocaleLowerCase().includes(q) ||
    topic.topic_desc.toLocaleLowerCase().includes(q)
  );
}

function AdminDashboard() {
  const location = useLocation();
  const flash = (location.state as { message?: string } | null)?.message;
  const [topics, setTopics] = useState<Topic[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [pendingDelete, setPendingDelete] = useState<Topic | null>(null);
  const [status, setStatus] = useState<string | null>(flash ?? null);

  useEffect(() => {
    let active = true;
    api
      .getTopics()
      .then((course) => {
        if (active) setTopics([...course.topics].sort((a, b) => a.topic_id - b.topic_id));
      })
      .catch((error: unknown) => {
        if (active)
          setLoadError(error instanceof ApiError ? error.message : 'Could not load topics.');
      });
    return () => {
      active = false;
    };
  }, []);

  const confirmDelete = async () => {
    const topic = pendingDelete;
    setPendingDelete(null);
    if (!topic) return;
    try {
      await api.deleteTopic(topic.topic_id);
      setTopics((current) => current?.filter((t) => t.topic_id !== topic.topic_id) ?? null);
      setStatus(`Deleted "${topic.topic_name}".`);
    } catch (error) {
      setStatus(error instanceof ApiError ? `Delete failed: ${error.message}` : 'Delete failed.');
    }
  };

  const visible = topics?.filter((topic) => matches(topic, query)) ?? [];

  return (
    <div className="flex flex-col gap-6">
      <DocumentTitle title="Admin: topics" />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <PageHeader
          title="Topics"
          titleLang="en"
          description="Edits are saved to the course files. Deploy the site to publish them."
        />
        <div className="flex flex-wrap gap-3">
          <ButtonLink to="/admin/ai" variant="secondary">
            Draft with AI
          </ButtonLink>
          <ButtonLink to="/admin/topics/new">New topic</ButtonLink>
        </div>
      </div>

      <p
        role="status"
        className={status ? 'rounded-xl bg-primary-soft px-4 py-3 font-semibold' : 'sr-only'}
      >
        {status}
      </p>

      {loadError && (
        <p role="alert" className="rounded-xl bg-accent-soft px-4 py-3 font-semibold">
          {loadError}
        </p>
      )}

      {topics === null && !loadError && <p className="text-muted">Loading topics…</p>}

      {topics && (
        <>
          <div className="max-w-md">
            <TextField
              label="Search topics"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              hint={`${visible.length} of ${topics.length} topics`}
            />
          </div>

          <ul aria-label="Topics" className="flex flex-col gap-3">
            {visible.map((topic) => (
              <li key={topic.topic_id}>
                <Card padding="sm" className="flex flex-wrap items-center gap-x-6 gap-y-3 p-4">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-soft font-bold text-primary-strong">
                    {topic.topic_id}
                  </span>
                  <div className="min-w-0 flex-1 basis-60">
                    <h2 lang="ga" className="text-lg font-semibold">
                      {topic.topic_name}
                    </h2>
                    <p className="text-muted">{topic.topic_desc}</p>
                  </div>
                  <p className="text-sm text-muted">
                    {topic.core_phrases.length} phrases · {topic.vocabulary.length} words
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <ButtonLink
                      aria-label={`Edit ${topic.topic_name}`}
                      to={`/admin/topics/${topic.topic_id}/edit`}
                      variant="secondary"
                      className="min-h-11"
                    >
                      Edit
                    </ButtonLink>
                    <Link
                      aria-label={`View ${topic.topic_name}`}
                      to={`/topici/${topic.topic_id}`}
                      className="inline-flex min-h-11 items-center rounded-xl px-3 font-semibold text-primary hover:bg-primary-soft"
                    >
                      View
                    </Link>
                    <Button
                      aria-label={`Delete ${topic.topic_name}`}
                      variant="ghost"
                      className="min-h-11"
                      onClick={() => setPendingDelete(topic)}
                    >
                      Delete
                    </Button>
                  </div>
                </Card>
              </li>
            ))}
          </ul>
          {visible.length === 0 && <p className="text-muted">No topics match "{query}".</p>}
        </>
      )}

      <ConfirmDialog
        open={pendingDelete !== null}
        onOpenChange={(open) => {
          if (!open) setPendingDelete(null);
        }}
        title="Delete this topic?"
        description={
          <>
            <span lang="ga" className="font-semibold text-ink">
              {pendingDelete?.topic_name}
            </span>{' '}
            will be removed from the course files. This can only be undone from version control.
          </>
        }
        confirmLabel="Delete topic"
        onConfirm={() => void confirmDelete()}
      />
    </div>
  );
}

export default AdminDashboard;
