import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { useNavigate } from 'react-router';
import api, { ApiError, type ChatResponse, type TopicInput } from '../../services/api';
import { cn } from '../../lib/cn';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { DocumentTitle } from '../ui/DocumentTitle';
import { TextAreaField } from '../ui/Field';
import { PageHeader } from '../ui/PageHeader';

type Mode = 'chat' | 'topic';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  usage?: ChatResponse['usage'];
  topic?: TopicInput;
  error?: boolean;
}

const MODES: Record<Mode, { label: string; hint: string; placeholder: string }> = {
  chat: {
    label: 'Chat',
    hint: 'Ask questions, get phrase ideas, check grammar.',
    placeholder: 'e.g. Suggest five phrases for ordering coffee',
  },
  topic: {
    label: 'Draft a topic',
    hint: 'Describe a topic; you get a full draft to check and save.',
    placeholder: 'e.g. Topic: Na Séasúir (the seasons), beginner level',
  },
};
const MODE_ORDER: Mode[] = ['chat', 'topic'];

const SUGGESTIONS: { mode: Mode; text: string }[] = [
  { mode: 'topic', text: 'Topic: An Aimsir (the weather), beginner level' },
  { mode: 'chat', text: 'Suggest phrases for ordering food in a café' },
  { mode: 'chat', text: 'List family vocabulary with pronunciation' },
];

function AIChat() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>('chat');
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [saved, setSaved] = useState<Record<number, string>>({});
  const endRef = useRef<HTMLDivElement>(null);
  const currentMode = MODES[mode];
  useEffect(() => {
    if (messages.length > 0)
      endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages]);

  const send = async () => {
    const text = input.trim();
    if (!text || busy) return;
    const history = messages
      .filter((m) => !m.error)
      .map((m) => `${m.role === 'user' ? 'Admin' : 'Assistant'}: ${m.content}`)
      .join('\n\n');
    setMessages((prev) => [...prev, { role: 'user', content: text }]);
    setInput('');
    setBusy(true);
    try {
      if (mode === 'topic') {
        const { topic } = await api.aiGenerateTopic(text);
        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            content: `Draft ready: ${topic.topic_name} (${topic.topic_desc}). ${topic.core_phrases.length} phrases, ${topic.vocabulary.length} words, grammar: ${topic.grammar_rule.title}.`,
            topic,
          },
        ]);
      } else {
        const reply = await api.aiChat(text, history);
        setMessages((prev) => [
          ...prev,
          { role: 'assistant', content: reply.response, usage: reply.usage },
        ]);
      }
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          error: true,
          content:
            error instanceof ApiError ? error.message : 'Something went wrong. Please try again.',
        },
      ]);
    } finally {
      setBusy(false);
    }
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    void send();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void send();
    }
  };

  const saveTopic = async (index: number, topic: TopicInput | undefined) => {
    if (!topic) return;
    try {
      const result = await api.createTopic(topic);
      setSaved((prev) => ({ ...prev, [index]: `Saved as topic ${result.topic.topic_id}.` }));
    } catch (error) {
      setSaved((prev) => ({
        ...prev,
        [index]: error instanceof ApiError ? `Save failed: ${error.message}` : 'Save failed.',
      }));
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <DocumentTitle title="Admin: AI assistant" />
      <PageHeader
        title="AI assistant"
        titleLang="en"
        description="Drafts are a starting point: check the Irish before publishing."
      />

      <Card className="flex flex-col gap-4">
        <ol aria-label="Conversation" aria-live="polite" className="flex flex-col gap-4">
          {messages.length === 0 && (
            <li className="text-muted">
              Start a chat or draft a topic. Your conversation is not saved when you leave this
              page.
            </li>
          )}
          {messages.map((message, index) => (
            <li
              key={index}
              className={cn(
                'max-w-[85%] rounded-2xl px-4 py-3',
                message.role === 'user'
                  ? 'self-end bg-primary text-on-primary'
                  : 'self-start bg-bg',
                message.error && 'bg-accent-soft',
              )}
            >
              <span className="sr-only">{message.role === 'user' ? 'You:' : 'Assistant:'}</span>
              <p className="whitespace-pre-wrap">{message.content}</p>
              {message.usage && (
                <p className="mt-2 text-xs text-muted">
                  {message.usage.prompt_tokens} tokens in · {message.usage.completion_tokens} out
                </p>
              )}
              {message.topic && (
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <Button
                    variant="secondary"
                    className="min-h-11"
                    onClick={() =>
                      navigate('/admin/topics/new', { state: { topicData: message.topic } })
                    }
                  >
                    Review and edit
                  </Button>
                  <Button
                    variant="ghost"
                    className="min-h-11"
                    disabled={index in saved}
                    onClick={() => void saveTopic(index, message.topic)}
                  >
                    Save as is
                  </Button>
                  {saved[index] && <span className="text-sm font-semibold">{saved[index]}</span>}
                </div>
              )}
            </li>
          ))}
          {busy && (
            <li className="self-start rounded-2xl bg-bg px-4 py-3 text-muted">
              {mode === 'topic' ? 'Drafting the topic… this can take 20 seconds.' : 'Thinking…'}
            </li>
          )}
        </ol>
        <div ref={endRef} />
      </Card>

      <form onSubmit={onSubmit} className="flex flex-col gap-4">
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 font-semibold">What do you want to do?</legend>
          <div className="flex flex-wrap gap-2">
            {MODE_ORDER.map((value) => ({ value, ...MODES[value] })).map((m) => (
              <label
                key={m.value}
                className={cn(
                  'inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border-2 px-4 font-semibold has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-primary',
                  mode === m.value
                    ? 'border-primary bg-primary-soft text-primary-strong'
                    : 'border-line bg-surface',
                )}
              >
                <input
                  type="radio"
                  name="mode"
                  value={m.value}
                  checked={mode === m.value}
                  onChange={() => setMode(m.value)}
                  className="sr-only"
                />
                {m.label}
              </label>
            ))}
          </div>
        </fieldset>

        <TextAreaField
          label={mode === 'topic' ? 'Describe the topic' : 'Message'}
          hint={`${currentMode.hint} Enter sends; Shift+Enter adds a line.`}
          placeholder={currentMode.placeholder}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={onKeyDown}
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {SUGGESTIONS.map((s) => (
              <Button
                key={s.text}
                variant="ghost"
                className="min-h-11 text-sm"
                onClick={() => {
                  setMode(s.mode);
                  setInput(s.text);
                }}
              >
                {s.text}
              </Button>
            ))}
          </div>
          <Button type="submit" disabled={busy || input.trim() === ''}>
            {busy ? 'Working…' : mode === 'topic' ? 'Draft topic' : 'Send'}
          </Button>
        </div>
      </form>
    </div>
  );
}

export default AIChat;
