import React, { useEffect, useRef, useState } from 'react';
import { createChatWebSocket, closeWebSocket, ChatCompletionRequest, ChatMessage } from '@/utils/websocketClient';
import getRepoUrl from '@/utils/getRepoUrl';
import RepoInfo from '@/types/repoinfo';
import Markdown from './Markdown';

export interface MermaidChatTarget {
  kind: 'node' | 'edge';
  label: string;
  sourceLabel?: string;
  targetLabel?: string;
  anchorRect: DOMRect; // node/edge rect — used only to key a clean remount per target
}

interface MermaidNodeChatProps {
  target: MermaidChatTarget;
  chartSrc: string;
  repoInfo: RepoInfo;
  provider?: string;
  model?: string;
  language?: string;
  onClose: () => void;
}

function buildSeedQuestion(target: MermaidChatTarget, chartSrc: string): string {
  const header =
    target.kind === 'node'
      ? `In this diagram, what does the "${target.label}" component do, and how does it interact with the other parts of the system? Reference the actual code where possible.`
      : `In this diagram, how does "${target.sourceLabel ?? '?'}" interact with "${target.targetLabel ?? '?'}"? Walk through the relationship and reference the actual code where possible.`;
  return `${header}\n\n\`\`\`mermaid\n${chartSrc}\n\`\`\``;
}

// Docked panel position: right edge of the viewport on desktop, bottom sheet on
// narrow screens. Never overlaps the centered diagram's clickable nodes.
function panelStyle(): React.CSSProperties {
  const isNarrow = typeof window !== 'undefined' && window.innerWidth <= 640;
  if (isNarrow) {
    return {
      position: 'fixed',
      left: 8,
      right: 8,
      bottom: 8,
      maxHeight: '70vh',
      zIndex: 60,
    };
  }
  return {
    position: 'fixed',
    top: '50%',
    right: 16,
    transform: 'translateY(-50%)',
    width: 'min(400px, calc(100vw - 32px))',
    maxHeight: '85vh',
    zIndex: 60,
  };
}

const MermaidNodeChat: React.FC<MermaidNodeChatProps> = ({
  target,
  chartSrc,
  repoInfo,
  provider,
  model,
  language,
  onClose,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [streaming, setStreaming] = useState('');
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const sentSeedRef = useRef(false);

  const sendMessages = (history: ChatMessage[]) => {
    closeWebSocket(wsRef.current);
    setStreaming('');
    setIsLoading(true);

    const request: ChatCompletionRequest = {
      repo_url: getRepoUrl(repoInfo),
      type: repoInfo.type,
      messages: history,
      provider: provider || '',
      model: model || '',
      language: language || 'en',
    };
    if (repoInfo.token) request.token = repoInfo.token;

    let full = '';
    wsRef.current = createChatWebSocket(
      request,
      (chunk) => {
        full += chunk;
        setStreaming(full);
      },
      () => {
        setIsLoading(false);
      },
      () => {
        setMessages((prev) => [...prev, { role: 'assistant', content: full }]);
        setStreaming('');
        setIsLoading(false);
      },
    );
  };

  useEffect(() => {
    if (sentSeedRef.current) return;
    sentSeedRef.current = true;
    const seed: ChatMessage = { role: 'user', content: buildSeedQuestion(target, chartSrc) };
    setMessages([seed]);
    sendMessages([seed]);
    return () => {
      closeWebSocket(wsRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Close on Escape only. No outside-click-to-close: with a docked panel the user
  // clicks diagram nodes freely to switch targets, so closing must be explicit.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
  }, [messages, streaming]);

  const handleSend = () => {
    const text = input.trim();
    if (!text || isLoading) return;
    setInput('');
    const next: ChatMessage[] = [...messages, { role: 'user', content: text }];
    setMessages(next);
    sendMessages(next);
  };

  const title =
    target.kind === 'node'
      ? target.label
      : `${target.sourceLabel ?? '?'} → ${target.targetLabel ?? '?'}`;

  const visibleMessages = messages.slice(1); // hide the seeded first user message (it includes the full chart)

  return (
    <div
      ref={containerRef}
      style={panelStyle()}
      className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-xl shadow-custom flex flex-col overflow-hidden"
      onMouseDown={(e) => e.stopPropagation()}
    >
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-[var(--border-color)]">
        <div className="min-w-0">
          <div className="text-[10px] uppercase tracking-wider text-[var(--muted)] font-medium">
            {target.kind === 'node' ? 'Component' : 'Relationship'}
          </div>
          <div className="text-sm font-semibold text-[var(--foreground)] truncate" title={title}>
            {title}
          </div>
        </div>
        <button
          onClick={onClose}
          className="text-[var(--muted)] hover:text-[var(--foreground)] p-1 rounded-md transition-colors"
          aria-label="Close"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>

      <div ref={bodyRef} className="flex-1 overflow-y-auto px-4 py-3 text-sm [overflow-wrap:anywhere]">
        {visibleMessages.length === 0 && !streaming && isLoading && (
          <div className="flex items-center gap-2 text-[var(--muted)] text-xs">
            <span className="w-1.5 h-1.5 bg-[var(--accent-primary)] rounded-full animate-pulse" />
            <span className="w-1.5 h-1.5 bg-[var(--accent-primary)] rounded-full animate-pulse [animation-delay:120ms]" />
            <span className="w-1.5 h-1.5 bg-[var(--accent-primary)] rounded-full animate-pulse [animation-delay:240ms]" />
            <span>Asking the repo…</span>
          </div>
        )}

        {visibleMessages.map((m, i) => (
          <div key={i} className={`mb-3 ${m.role === 'user' ? 'flex justify-end' : ''}`}>
            {m.role === 'user' ? (
              <div className="bg-[var(--accent-primary)] text-white rounded-2xl rounded-tr-sm px-3 py-2 max-w-[85%] text-[13px]">
                {m.content}
              </div>
            ) : (
              <div className="text-[var(--foreground)]">
                <Markdown content={m.content} />
              </div>
            )}
          </div>
        ))}

        {streaming && (
          <div className="text-[var(--foreground)]">
            <Markdown content={streaming} />
          </div>
        )}
      </div>

      <div className="border-t border-[var(--border-color)] px-3 py-2 flex items-end gap-2">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSend();
            }
          }}
          placeholder="Ask a follow-up…"
          rows={1}
          className="flex-1 resize-none bg-[var(--surface)] border border-[var(--border-color)] rounded-lg px-3 py-2 text-sm text-[var(--foreground)] focus:outline-none focus:border-[var(--accent-primary)] focus:ring-2 focus:ring-[var(--accent-primary)]/15"
        />
        <button
          onClick={handleSend}
          disabled={!input.trim() || isLoading}
          className="btn-japanese disabled:opacity-40 disabled:cursor-not-allowed text-sm"
        >
          Send
        </button>
      </div>
    </div>
  );
};

export default MermaidNodeChat;
