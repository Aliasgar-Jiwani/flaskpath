import { useEffect, useMemo, useRef } from 'react';

interface PreviewFrameProps {
  body: string;
  contentType: string;
  statusCode: number;
  currentPath: string;
  onNavigate: (path: string) => void;
  onFormSubmit: (action: string, method: string, form: Record<string, string>) => void;
}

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
    contentHtml = `<!doctype html><html><body style="font-family: ui-monospace, monospace; background:#191d21; color:#eceae4; padding:16px; margin:0; white-space:pre-wrap; word-break:break-word;">${escapeHtml(formatted)}</body></html>`;
  } else if (isPlain) {
    contentHtml = `<!doctype html><html><body style="font-family: ui-monospace, monospace; padding:16px; margin:0; white-space:pre-wrap; word-break:break-word; color:#1e2421;">${escapeHtml(body)}</body></html>`;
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
})();
</script>`;

  if (/<\/body>/i.test(contentHtml)) {
    return contentHtml.replace(/<\/body>/i, `${bridge}</body>`);
  }
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0; font-family: system-ui, -apple-system, sans-serif; color:#1e2421; background:#fff; padding:12px;">${contentHtml}${bridge}</body></html>`;
}

export function PreviewFrame({
  body,
  contentType,
  statusCode,
  currentPath,
  onNavigate,
  onFormSubmit,
}: PreviewFrameProps) {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const navRef = useRef(onNavigate);
  const submitRef = useRef(onFormSubmit);
  navRef.current = onNavigate;
  submitRef.current = onFormSubmit;

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.source !== iframeRef.current?.contentWindow) return;
      const data = event.data as {
        source?: string;
        type?: 'navigate' | 'submit';
        path?: string;
        method?: string;
        form?: Record<string, string>;
      };
      if (!data || data.source !== 'flaskpath-preview') return;
      if (data.type === 'navigate' && data.path) {
        navRef.current(data.path);
      } else if (data.type === 'submit' && data.path) {
        submitRef.current(data.path, data.method ?? 'POST', data.form ?? {});
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  const srcDoc = useMemo(
    () => buildSrcDoc(body, contentType, currentPath),
    [body, contentType, currentPath],
  );

  const badgeClass =
    statusCode >= 200 && statusCode < 300
      ? 'badge badge--ok'
      : statusCode >= 400
        ? 'badge badge--err'
        : 'badge badge--warn';

  return (
    <div className="preview-frame-card">
      <div className="preview-meta-bar">
        <span className={badgeClass}>HTTP {statusCode}</span>
        <span>{contentType.split(';')[0]}</span>
      </div>
      <iframe
        ref={iframeRef}
        title="Flask app preview"
        className="preview-iframe"
        sandbox="allow-scripts allow-forms"
        srcDoc={srcDoc}
      />
    </div>
  );
}
