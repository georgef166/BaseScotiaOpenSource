import React, { useEffect, useRef, useState } from 'react';
import mermaid from 'mermaid';
import RepoInfo from '@/types/repoinfo';
import MermaidNodeChat, { MermaidChatTarget } from './MermaidNodeChat';
// We'll use dynamic import for svg-pan-zoom

// Initialize mermaid with defaults - Japanese aesthetic
mermaid.initialize({
  startOnLoad: true,
  theme: 'neutral',
  securityLevel: 'loose',
  suppressErrorRendering: true,
  logLevel: 'error',
  maxTextSize: 100000, // Increase text size limit
  htmlLabels: true,
  flowchart: {
    htmlLabels: true,
    curve: 'basis',
    nodeSpacing: 60,
    rankSpacing: 60,
    padding: 20,
  },
  themeCSS: `
    /* Japanese aesthetic styles for all diagrams */
    .node rect, .node circle, .node ellipse, .node polygon, .node path {
      fill: #f8f4e6;
      stroke: #d7c4bb;
      stroke-width: 1px;
    }
    .edgePath .path {
      stroke: #ec111a;
      stroke-width: 1.5px;
    }
    .edgeLabel {
      background-color: transparent;
      color: #333333;
      p {
        background-color: transparent !important;
      }
    }
    .label {
      color: #333333;
    }
    .cluster rect {
      fill: #f8f4e6;
      stroke: #d7c4bb;
      stroke-width: 1px;
    }

    /* Sequence diagram specific styles */
    .actor {
      fill: #f8f4e6;
      stroke: #d7c4bb;
      stroke-width: 1px;
    }
    text.actor {
      fill: #333333;
      stroke: none;
    }
    .messageText {
      fill: #333333;
      stroke: none;
    }
    .messageLine0, .messageLine1 {
      stroke: #ec111a;
    }
    .noteText {
      fill: #333333;
    }

    /* Dark mode overrides - will be applied with data-theme="dark" */
    [data-theme="dark"] .node rect,
    [data-theme="dark"] .node circle,
    [data-theme="dark"] .node ellipse,
    [data-theme="dark"] .node polygon,
    [data-theme="dark"] .node path {
      fill: #222222;
      stroke: #5d4037;
    }
    [data-theme="dark"] .edgePath .path {
      stroke: #ff2a33;
    }
    [data-theme="dark"] .edgeLabel {
      background-color: transparent;
      color: #f0f0f0;
    }
    [data-theme="dark"] .label {
      color: #f0f0f0;
    }
    [data-theme="dark"] .cluster rect {
      fill: #222222;
      stroke: #5d4037;
    }
    [data-theme="dark"] .flowchart-link {
      stroke: #ff2a33;
    }

    /* Dark mode sequence diagram overrides */
    [data-theme="dark"] .actor {
      fill: #222222;
      stroke: #5d4037;
    }
    [data-theme="dark"] text.actor {
      fill: #f0f0f0;
      stroke: none;
    }
    [data-theme="dark"] .messageText {
      fill: #f0f0f0;
      stroke: none;
      font-weight: 500;
    }
    [data-theme="dark"] .messageLine0, [data-theme="dark"] .messageLine1 {
      stroke: #ff2a33;
      stroke-width: 1.5px;
    }
    [data-theme="dark"] .noteText {
      fill: #f0f0f0;
    }
    /* Additional styles for sequence diagram text */
    [data-theme="dark"] #sequenceNumber {
      fill: #f0f0f0;
    }
    [data-theme="dark"] text.sequenceText {
      fill: #f0f0f0;
      font-weight: 500;
    }
    [data-theme="dark"] text.loopText, [data-theme="dark"] text.loopText tspan {
      fill: #f0f0f0;
    }
    /* Add a subtle background to message text for better readability */
    [data-theme="dark"] .messageText, [data-theme="dark"] text.sequenceText {
      paint-order: stroke;
      stroke: #1a1a1a;
      stroke-width: 2px;
      stroke-linecap: round;
      stroke-linejoin: round;
    }

    /* Force text elements to be properly colored */
    text[text-anchor][dominant-baseline],
    text[text-anchor][alignment-baseline],
    .nodeLabel,
    .edgeLabel,
    .label,
    text {
      fill: #777 !important;
    }

    [data-theme="dark"] text[text-anchor][dominant-baseline],
    [data-theme="dark"] text[text-anchor][alignment-baseline],
    [data-theme="dark"] .nodeLabel,
    [data-theme="dark"] .edgeLabel,
    [data-theme="dark"] .label,
    [data-theme="dark"] text {
      fill: #f0f0f0 !important;
    }

    /* Add clickable element styles with subtle transitions */
    .clickable {
      transition: all 0.3s ease;
    }
    .clickable:hover {
      transform: scale(1.03);
      cursor: pointer;
    }
    .clickable:hover > * {
      filter: brightness(0.95);
    }

    /* Interactive node/edge affordances (enabled when repoInfo is wired) */
    .mermaid-interactive .node,
    .mermaid-interactive .actor,
    .mermaid-interactive g.classGroup,
    .mermaid-interactive g.entityBox,
    .mermaid-interactive .edgePath,
    .mermaid-interactive .messageLine0,
    .mermaid-interactive .messageLine1 {
      cursor: pointer;
      transition: filter 220ms ease;
    }
    .mermaid-interactive .node *,
    .mermaid-interactive .actor *,
    .mermaid-interactive g.classGroup *,
    .mermaid-interactive g.entityBox * {
      cursor: pointer;
    }
    /* Node hover: glow + red stroke so it's obviously clickable (no movement) */
    .mermaid-interactive .node:hover,
    .mermaid-interactive g.classGroup:hover,
    .mermaid-interactive g.entityBox:hover,
    .mermaid-interactive .actor:hover {
      filter: drop-shadow(0 0 8px rgba(200, 16, 46, 0.7));
    }
    .mermaid-interactive .node:hover rect,
    .mermaid-interactive .node:hover circle,
    .mermaid-interactive .node:hover polygon,
    .mermaid-interactive .node:hover path,
    .mermaid-interactive g.classGroup:hover rect,
    .mermaid-interactive g.entityBox:hover rect,
    .mermaid-interactive .actor:hover {
      stroke: #c8102e !important;
      stroke-width: 2.5px !important;
      transition: stroke 220ms ease, stroke-width 220ms ease;
    }
    /* Edge hover: turn Scotia red and thicken */
    .mermaid-interactive .edgePath:hover path.path,
    .mermaid-interactive .messageLine0:hover,
    .mermaid-interactive .messageLine1:hover {
      stroke: #c8102e !important;
      stroke-width: 3.5px !important;
      filter: drop-shadow(0 0 4px rgba(200, 16, 46, 0.55));
      transition: stroke 200ms ease, stroke-width 200ms ease, filter 200ms ease;
    }
    .mermaid-interactive .edgePath path.path,
    .mermaid-interactive .messageLine0,
    .mermaid-interactive .messageLine1 {
      transition: stroke 200ms ease, stroke-width 200ms ease, filter 200ms ease;
    }

    /* Persistent marker on the node/edge currently bound to the open chat popover. */
    .mermaid-interactive .mermaid-active rect,
    .mermaid-interactive .mermaid-active circle,
    .mermaid-interactive .mermaid-active polygon,
    .mermaid-interactive .mermaid-active path {
      stroke: #c8102e;
      stroke-width: 2.5px;
      filter: drop-shadow(0 0 6px rgba(200, 16, 46, 0.65));
    }
    .mermaid-interactive .mermaid-active.edgePath path.path,
    .mermaid-interactive .messageLine0.mermaid-active,
    .mermaid-interactive .messageLine1.mermaid-active {
      stroke: #c8102e;
      stroke-width: 3px;
    }
  `,
  fontFamily: 'var(--font-geist-sans), var(--font-serif-jp), sans-serif',
  fontSize: 12,
});

interface MermaidProps {
  chart: string;
  className?: string;
  zoomingEnabled?: boolean;
  repoInfo?: RepoInfo;
  provider?: string;
  model?: string;
  language?: string;
}

// Full screen modal component for the diagram
const FullScreenModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
}> = ({ isOpen, onClose, children }) => {
  const modalRef = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(1);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  // Handle click outside to close
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(e.target as Node)) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
    }

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
    };
  }, [isOpen, onClose]);

  // Reset zoom when modal opens
  useEffect(() => {
    if (isOpen) {
      setZoom(1);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-75 p-4">
      <div
        ref={modalRef}
        className="bg-[var(--card-bg)] rounded-lg shadow-custom max-w-5xl max-h-[90vh] w-full overflow-hidden flex flex-col card-japanese"
      >
        {/* Modal header with controls */}
        <div className="flex items-center justify-between p-4 border-b border-[var(--border-color)]">
          <div className="font-medium text-[var(--foreground)] font-serif">図表表示</div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setZoom(Math.max(0.5, zoom - 0.1))}
                className="text-[var(--foreground)] hover:bg-[var(--accent-primary)]/10 p-2 rounded-md border border-[var(--border-color)] transition-colors"
                aria-label="Zoom out"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8"></circle>
                  <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                  <line x1="8" y1="11" x2="14" y2="11"></line>
                </svg>
              </button>
              <span className="text-sm text-[var(--muted)]">{Math.round(zoom * 100)}%</span>
              <button
                onClick={() => setZoom(Math.min(2, zoom + 0.1))}
                className="text-[var(--foreground)] hover:bg-[var(--accent-primary)]/10 p-2 rounded-md border border-[var(--border-color)] transition-colors"
                aria-label="Zoom in"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8"></circle>
                  <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                  <line x1="11" y1="8" x2="11" y2="14"></line>
                  <line x1="8" y1="11" x2="14" y2="11"></line>
                </svg>
              </button>
              <button
                onClick={() => setZoom(1)}
                className="text-[var(--foreground)] hover:bg-[var(--accent-primary)]/10 p-2 rounded-md border border-[var(--border-color)] transition-colors"
                aria-label="Reset zoom"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"></path>
                  <path d="M21 3v5h-5"></path>
                </svg>
              </button>
            </div>
            <button
              onClick={onClose}
              className="text-[var(--foreground)] hover:bg-[var(--accent-primary)]/10 p-2 rounded-md border border-[var(--border-color)] transition-colors"
              aria-label="Close"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          </div>
        </div>

        {/* Modal content with zoom */}
        <div className="overflow-auto p-6 flex-1 flex items-center justify-center bg-[var(--background)]/50">
          <div
            style={{
              transform: `scale(${zoom})`,
              transformOrigin: 'center center',
              transition: 'transform 0.3s ease-out'
            }}
          >
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};

const Mermaid: React.FC<MermaidProps> = ({
  chart,
  className = '',
  zoomingEnabled = false,
  repoInfo,
  provider,
  model,
  language,
}) => {
  const [svg, setSvg] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [chatTarget, setChatTarget] = useState<MermaidChatTarget | null>(null);
  const mermaidRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const svgHostRef = useRef<HTMLDivElement>(null);
  const activeElRef = useRef<Element | null>(null);
  const activeElIdRef = useRef<string | null>(null);
  const idRef = useRef(`mermaid-${Math.random().toString(36).substring(2, 9)}`);
  const interactive = !!repoInfo;

  const setActiveEl = (el: Element | null) => {
    if (activeElRef.current && activeElRef.current !== el) {
      activeElRef.current.classList.remove('mermaid-active');
    }
    if (el) {
      el.classList.add('mermaid-active');
      if (el.id) activeElIdRef.current = el.id;
    } else {
      activeElIdRef.current = null;
    }
    activeElRef.current = el;
  };
  const isDarkModeRef = useRef(
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-color-scheme: dark)').matches
  );

  // Initialize pan-zoom functionality when SVG is rendered.
  // Skipped when interactive — its mousedown handling races with our click handlers.
  useEffect(() => {
    if (svg && zoomingEnabled && !interactive && containerRef.current) {
      const initializePanZoom = async () => {
        const svgElement = containerRef.current?.querySelector("svg");
        if (svgElement) {
          // Remove any max-width constraints
          svgElement.style.maxWidth = "none";
          svgElement.style.width = "100%";
          svgElement.style.height = "100%";

          try {
            // Dynamically import svg-pan-zoom only when needed in the browser
            const svgPanZoom = (await import("svg-pan-zoom")).default;

            svgPanZoom(svgElement, {
              zoomEnabled: true,
              controlIconsEnabled: true,
              fit: true,
              center: true,
              minZoom: 0.1,
              maxZoom: 10,
              zoomScaleSensitivity: 0.3,
            });
          } catch (error) {
            console.error("Failed to load svg-pan-zoom:", error);
          }
        }
      };

      // Wait for the SVG to be rendered
      setTimeout(() => {
        void initializePanZoom();
      }, 100);
    }
  }, [svg, zoomingEnabled, interactive]);

  useEffect(() => {
    if (!chart) return;

    let isMounted = true;

    const renderChart = async () => {
      if (!isMounted) return;

      try {
        setError(null);
        setSvg('');

        // Render the chart directly without preprocessing
        const { svg: renderedSvg } = await mermaid.render(idRef.current, chart);

        if (!isMounted) return;

        let processedSvg = renderedSvg;
        if (isDarkModeRef.current) {
          processedSvg = processedSvg.replace('<svg ', '<svg data-theme="dark" ');
        }

        setSvg(processedSvg);

        // Call mermaid.contentLoaded to ensure proper initialization
        setTimeout(() => {
          mermaid.contentLoaded();
        }, 50);
      } catch (err) {
        console.error('Mermaid rendering error:', err);

        const errorMessage = err instanceof Error ? err.message : String(err);

        if (isMounted) {
          setError(`Failed to render diagram: ${errorMessage}`);

          if (mermaidRef.current) {
            mermaidRef.current.innerHTML = `
              <div class="text-red-500 dark:text-red-400 text-xs mb-1">Syntax error in diagram</div>
              <pre class="text-xs overflow-auto p-2 bg-gray-100 dark:bg-gray-800 rounded">${chart}</pre>
            `;
          }
        }
      }
    };

    renderChart();

    return () => {
      isMounted = false;
    };
  }, [chart]);

  // Attach a SINGLE delegated handler on the STABLE host div (React-controlled,
  // ref never swapped) in capture phase. Critically, the handler re-resolves the
  // LIVE <svg> on every event instead of closing over a `root` reference — mermaid
  // replaces the SVG content via mermaid.contentLoaded() ~50ms after render, which
  // would leave any captured `root` stale and make clicks silently no-op (this was
  // the "click once then dead" bug). The `mermaid-interactive` marker class lives on
  // the host div (see JSX) so it survives those innerHTML swaps too.
  useEffect(() => {
    if (!interactive) return;
    const host = svgHostRef.current;
    if (!host) return;

    const getNodeLabel = (el: Element): string => {
      const fo = el.querySelector('foreignObject .nodeLabel, foreignObject span, foreignObject');
      if (fo && fo.textContent) return fo.textContent.trim();
      const txt = el.querySelector('text');
      if (txt && txt.textContent) return txt.textContent.trim();
      const id = el.getAttribute('id') || '';
      return id.replace(/^flowchart-/, '').replace(/-\d+$/, '') || 'node';
    };

    const findNodeLabel = (root: Element, idFragment: string): string => {
      const node =
        root.querySelector(`g.node[id*="-${idFragment}-"]`) ||
        root.querySelector(`g.node[id$="-${idFragment}"]`);
      return node ? getNodeLabel(node) : idFragment;
    };

    const parseEdgeId = (id: string): { source: string; target: string } | null => {
      const m = id.match(/^L[_-](.+?)[_-](.+?)[_-]\d+$/);
      if (!m) return null;
      return { source: m[1], target: m[2] };
    };

    const NODE_SEL = 'g.node, g.actor, rect.actor, text.actor, g.classGroup, g.entityBox';
    const EDGE_SEL = 'g.edgePath, .messageLine0, .messageLine1';

    const findHit = (target: EventTarget | null): { el: Element; kind: 'node' | 'edge' } | null => {
      if (!(target instanceof Element) || !host.contains(target)) return null;
      const nodeEl = target.closest(NODE_SEL);
      if (nodeEl) return { el: nodeEl, kind: 'node' };
      const edgeEl = target.closest(EDGE_SEL);
      if (edgeEl) return { el: edgeEl, kind: 'edge' };
      return null;
    };

    const onMouseDownCapture = (e: MouseEvent) => {
      if (findHit(e.target)) e.stopPropagation();
    };

    const onClickCapture = (e: MouseEvent) => {
      const hit = findHit(e.target);
      if (!hit) return;
      e.stopPropagation();

      const root = host.querySelector('svg');
      if (!root) return;
      const { el, kind } = hit;
      const anchorRect = (el as SVGGraphicsElement).getBoundingClientRect();

      let label: string;
      let sourceLabel: string | undefined;
      let targetLabel: string | undefined;

      if (kind === 'edge' && el.matches('g.edgePath')) {
        const id = el.getAttribute('id') || '';
        const parsed = parseEdgeId(id);
        sourceLabel = parsed ? findNodeLabel(root, parsed.source) : undefined;
        targetLabel = parsed ? findNodeLabel(root, parsed.target) : undefined;
        label = parsed ? `${sourceLabel} → ${targetLabel}` : 'edge';
      } else if (kind === 'edge') {
        const msgText = el.previousElementSibling?.classList.contains('messageText')
          ? (el.previousElementSibling.textContent || '').trim()
          : '';
        label = msgText || 'sequence step';
        sourceLabel = msgText ? `before "${msgText}"` : undefined;
        targetLabel = msgText ? `after "${msgText}"` : undefined;
      } else {
        label = getNodeLabel(el);
      }

      setActiveEl(el);
      setChatTarget({ kind, label, sourceLabel, targetLabel, anchorRect });
    };

    host.addEventListener('click', onClickCapture, true);
    host.addEventListener('mousedown', onMouseDownCapture, true);

    return () => {
      host.removeEventListener('click', onClickCapture, true);
      host.removeEventListener('mousedown', onMouseDownCapture, true);
    };
  }, [interactive, svg]);

  // Re-apply the active-node highlight after mermaid swaps the SVG content
  // (contentLoaded / re-render), since a class on an SVG child gets wiped.
  useEffect(() => {
    if (!interactive || !svgHostRef.current || !chatTarget) return;
    const root = svgHostRef.current.querySelector('svg');
    if (root && activeElRef.current && !root.contains(activeElRef.current) && activeElIdRef.current) {
      const el = root.querySelector(`[id="${(window.CSS?.escape ?? ((s: string) => s))(activeElIdRef.current)}"]`);
      if (el) setActiveEl(el);
    }
  }, [svg, interactive, chatTarget]);

  const handleDiagramClick = () => {
    if (!error && svg) {
      setIsFullscreen(true);
    }
  };

  if (error) {
    return (
      <div className={`border border-[var(--highlight)]/30 rounded-md p-4 bg-[var(--highlight)]/5 ${className}`}>
        <div className="flex items-center mb-3">
          <div className="text-[var(--highlight)] text-xs font-medium flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            図表レンダリングエラー
          </div>
        </div>
        <div ref={mermaidRef} className="text-xs overflow-auto"></div>
        <div className="mt-3 text-xs text-[var(--muted)] font-serif">
          図表に構文エラーがあり、レンダリングできません。
        </div>
      </div>
    );
  }

  if (!svg) {
    return (
      <div className={`flex justify-center items-center p-4 ${className}`}>
        <div className="flex items-center space-x-2">
          <div className="w-2 h-2 bg-[var(--accent-primary)]/70 rounded-full animate-pulse"></div>
          <div className="w-2 h-2 bg-[var(--accent-primary)]/70 rounded-full animate-pulse delay-75"></div>
          <div className="w-2 h-2 bg-[var(--accent-primary)]/70 rounded-full animate-pulse delay-150"></div>
          <span className="text-[var(--muted)] text-xs ml-2 font-serif">図表を描画中...</span>
        </div>
      </div>
    );
  }

  return (
    <>
      <div
        ref={containerRef}
        className={`w-full max-w-full ${zoomingEnabled ? "h-[600px] p-4" : ""}`}
      >
        <div
          className={`relative group ${zoomingEnabled ? "h-full rounded-lg border-2 border-black" : ""}`}
        >
          <div
            ref={svgHostRef}
            className={`flex justify-center overflow-auto text-center my-2 ${interactive ? 'mermaid-interactive' : 'cursor-pointer hover:shadow-md'} transition-shadow duration-200 rounded-md ${className} ${zoomingEnabled ? "h-full" : ""}`}
            dangerouslySetInnerHTML={{ __html: svg }}
            onClick={zoomingEnabled || interactive ? undefined : handleDiagramClick}
            title={zoomingEnabled ? undefined : interactive ? "Click a node or edge to ask about it" : "Click to view fullscreen"}
          />

          {!zoomingEnabled && (
            <div className="absolute top-2 right-2 bg-gray-700/70 dark:bg-gray-900/70 text-white p-1.5 rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center gap-1.5 text-xs shadow-md pointer-events-none">
              <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                <line x1="11" y1="8" x2="11" y2="14"></line>
                <line x1="8" y1="11" x2="14" y2="11"></line>
              </svg>
              <span>Click to zoom</span>
            </div>
          )}

          {interactive && (
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); setIsFullscreen(true); }}
              className="absolute top-2 right-2 z-10 bg-[var(--card-bg)] border border-[var(--border-color)] text-[var(--muted)] hover:text-[var(--accent-primary)] p-1.5 rounded-md shadow-custom opacity-70 hover:opacity-100 transition-opacity"
              aria-label="Open diagram in fullscreen"
              title="Open in fullscreen"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
              </svg>
            </button>
          )}
        </div>
      </div>

      {(!zoomingEnabled || interactive) && (
        <FullScreenModal
          isOpen={isFullscreen}
          onClose={() => setIsFullscreen(false)}
        >
          <div dangerouslySetInnerHTML={{ __html: svg }} />
        </FullScreenModal>
      )}

      {interactive && chatTarget && repoInfo && (
        <MermaidNodeChat
          key={`${chatTarget.kind}|${chatTarget.label}|${chatTarget.sourceLabel ?? ''}|${chatTarget.targetLabel ?? ''}|${Math.round(chatTarget.anchorRect.top)}|${Math.round(chatTarget.anchorRect.left)}`}
          target={chatTarget}
          chartSrc={chart}
          repoInfo={repoInfo}
          provider={provider}
          model={model}
          language={language}
          onClose={() => {
            setActiveEl(null);
            setChatTarget(null);
          }}
        />
      )}
    </>
  );
};



export default Mermaid;