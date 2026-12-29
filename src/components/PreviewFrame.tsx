import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Laptop, MoveHorizontal, Smartphone, type LucideIcon } from 'lucide-react';

interface PreviewFrameProps {
  body: string;
  contentType: string;
  statusCode: number;
  currentPath: string;
  onNavigate: (path: string) => void;
  onFormSubmit: (action: string, method: string, form: Record<string, string>) => void;
  /** Address bar or file name shown on top of the page. */
  bar?: ReactNode;
  /** Plain HTML files never went through a server, so they have no status code to show. */
  showStatus?: boolean;
}

type PreviewSize = 'fit' | 'phone' | 'laptop';

const SIZES: Array<{ id: PreviewSize; label: string; width?: number; Icon: LucideIcon }> = [
  { id: 'fit', label: 'Fit the panel', Icon: MoveHorizontal },
  { id: 'phone', label: 'Phone, 360 pixels wide', width: 360, Icon: Smartphone },
  { id: 'laptop', label: 'Laptop, 1024 pixels wide', width: 1024, Icon: Laptop },
];

const MIN_HEIGHT = 180;
const MAX_HEIGHT = 560;

const STATUS_TEXT: Record<number, string> = {
  200: 'OK',
  201: 'Created',
  204: 'No Content',
  302: 'Found',
  400: 'Bad Request',
  401: 'Unauthorized',
  403: 'Forbidden',
  404: 'Not Found',
  405: 'Method Not Allowed',
  413: 'Content Too Large',
  415: 'Unsupported Media Type',
  500: 'Internal Server Error',
};

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/**
 * Injects a lightweight bridge script inside the sandboxed preview iframe
 * so clicking <a href="..."> or submitting <form> routes through Flask's
 * test_client() in the Pyodide worker instead of leaving the sandbox.
 */
function buildSrcDoc(body: string, contentType: string, currentPath: string): string {
  const isJson = contentType.includes('application/json');
  const isPlain = contentType.includes('text/plain');

  let contentHtml = body;
  if (isJson) {
    let formatted = body;
    try {
      formatted = JSON.stringify(JSON.parse(body), null, 2);
    } catch {
      // keep raw
    }
    contentHtml = `<!doctype html><html><body style="font-family: ui-monospace, monospace; background:#18221f; color:#e9efed; padding:16px; margin:0; white-space:pre-wrap; word-break:break-word;">${escapeHtml(formatted)}</body></html>`;
  } else if (isPlain) {
    contentHtml = `<!doctype html><html><body style="font-family: ui-monospace, monospace; padding:16px; margin:0; white-space:pre-wrap; word-break:break-word; color:#15211d;">${escapeHtml(body)}</body></html>`;
  }

  const bridge = `
<script>
(function () {
  var CURRENT_PATH = ${JSON.stringify(currentPath)};
  function toAppPath(raw) {
    if (!raw) return CURRENT_PATH || "/";
    if (raw.startsWith("#")) return null;
    if (/^(mailto:|tel:|javascript:)/i.test(raw)) return null;
    if (/^https?:/i.test(raw)) return null;
    if (raw.startsWith("/")) return raw;
    var base = CURRENT_PATH.endsWith("/") ? CURRENT_PATH : CURRENT_PATH.replace(/[^/]*$/, "");
    return (base + raw).replace(/\\/+/g, "/");
  }
  document.addEventListener("click", function (e) {
    var a = e.target && e.target.closest ? e.target.closest("a[href]") : null;
    if (!a) return;
    var href = a.getAttribute("href") || "";
    var target = toAppPath(href);
    if (target) {
      e.preventDefault();
      parent.postMessage({ source: "flaskpath-preview", type: "navigate", path: target }, "*");
    }
  }, true);
  document.addEventListener("submit", function (e) {
    var form = e.target;
    if (!form || form.tagName !== "FORM") return;
    e.preventDefault();
    var actionAttr = form.getAttribute("action") || CURRENT_PATH || "/";
    var method = (form.getAttribute("method") || "GET").toUpperCase();
    var target = toAppPath(actionAttr) || "/";
    var fd = new FormData(form);
    var data = {};
    fd.forEach(function (v, k) { data[k] = typeof v === "string" ? v : v.name; });
    parent.postMessage({ source: "flaskpath-preview", type: "submit", path: target, method: method, form: data }, "*");
  }, true);
  function sendHeight() {
    if (!document.body) return;
    var style = getComputedStyle(document.body);
    var height = document.body.offsetHeight + (parseFloat(style.marginTop) || 0) + (parseFloat(style.marginBottom) || 0);
    parent.postMessage({ source: "flaskpath-preview", type: "height", height: height }, "*");
  }
  window.addEventListener("load", sendHeight);
  if (window.ResizeObserver) new ResizeObserver(sendHeight).observe(document.body);
})();
</script>`;

  if (/<\/body>/i.test(contentHtml)) {
    return contentHtml.replace(/<\/body>/i, `${bridge}</body>`);
  }
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0; font-family: system-ui, -apple-system, sans-serif; color:#15211d; background:#fff; padding:12px;">${contentHtml}${bridge}</body></html>`;
}

export function PreviewFrame({
  body,
  contentType,
  statusCode,
  currentPath,
  onNavigate,
  onFormSubmit,
  bar,
  showStatus = true,
}: PreviewFrameProps) {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const viewRef = useRef<HTMLDivElement | null>(null);
  const navRef = useRef(onNavigate);
  const submitRef = useRef(onFormSubmit);
  navRef.current = onNavigate;
  submitRef.current = onFormSubmit;

  const [size, setSize] = useState<PreviewSize>('fit');
  const [panelWidth, setPanelWidth] = useState(0);
  const [pageHeight, setPageHeight] = useState(MIN_HEIGHT);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.source !== iframeRef.current?.contentWindow) return;
      const data = event.data as {
        source?: string;
        type?: 'navigate' | 'submit' | 'height';
        path?: string;
        method?: string;
        form?: Record<string, string>;
        height?: number;
      };
      if (!data || data.source !== 'flaskpath-preview') return;
      if (data.type === 'navigate' && data.path) {
        navRef.current(data.path);
      } else if (data.type === 'submit' && data.path) {
        submitRef.current(data.path, data.method ?? 'POST', data.form ?? {});
      } else if (data.type === 'height' && typeof data.height === 'number') {
        setPageHeight(data.height);
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  useEffect(() => {
    const el = viewRef.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => setPanelWidth(entry.contentRect.width));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const srcDoc = useMemo(
    () => buildSrcDoc(body, contentType, currentPath),
    [body, contentType, currentPath],
  );

  // A page wider than the panel is drawn at its real width, then scaled down to fit.
  const width = SIZES.find((s) => s.id === size)?.width;
  const scale = width && panelWidth ? Math.min(1, panelWidth / width) : 1;
  const height = Math.max(MIN_HEIGHT, Math.min(Math.ceil(pageHeight * scale), MAX_HEIGHT));

  const tone = statusCode >= 400 ? 'err' : statusCode >= 300 ? 'warn' : 'ok';

  return (
    <div className="browser">
      {bar}
      <div className="browser-meta">
        {showStatus ? (
          <span className={`tag tag--${tone}`}>
            {statusCode} {STATUS_TEXT[statusCode] ?? ''}
          </span>
        ) : (
          <span>Page preview</span>
        )}
        <div className="segmented" role="group" aria-label="Preview width">
          {SIZES.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              aria-pressed={size === id}
              aria-label={label}
              title={label}
              onClick={() => setSize(id)}
            >
              <Icon size={17} aria-hidden="true" />
            </button>
          ))}
        </div>
      </div>
      <div className="browser-view" ref={viewRef} style={{ height }}>
        <iframe
          ref={iframeRef}
          title="Preview of your page"
          sandbox="allow-scripts allow-forms"
          srcDoc={srcDoc}
          style={
            width
              ? { width, height: height / scale, transform: `scale(${scale})`, marginInline: scale === 1 ? 'auto' : 0 }
              : { width: '100%', height }
          }
        />
      </div>
    </div>
  );
}
