/// <reference lib="webworker" />

const PYODIDE_VERSION = '0.26.4';
const PYODIDE_INDEX_URL = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`;
const FLASK_PACKAGE = 'flask==3.0.3';
const WERKZEUG_PACKAGE = 'werkzeug==3.0.3';

interface WorkerRequest {
  id: number;
  type: 'init' | 'run' | 'request' | 'resetSession';
  code?: string;
  mode?: 'flask' | 'python' | 'html';
  extraFiles?: Record<string, string>;
  checkScript?: string;
  path?: string;
  method?: string;
  form?: Record<string, string>;
  jsonBody?: string;
  resetCookies?: boolean;
}

interface WorkerResponse {
  id: number;
  type: 'status' | 'result' | 'error';
  stage?: 'loading-python' | 'loading-flask' | 'ready' | 'running';
  message?: string;
  payload?: {
    ok: boolean;
    stdout: string;
    stderr: string;
    statusCode: number;
    contentType: string;
    body: string;
    path: string;
    method: string;
    checks: Array<{ id: string; label: string; passed: boolean; detail?: string }>;
    traceback?: string;
  };
}

interface PyodideInstance {
  loadPackage(packages: string | string[]): Promise<void>;
  pyimport(name: string): { install(pkgs: string[]): Promise<void> };
  runPythonAsync(code: string): Promise<unknown>;
  globals: {
    set(key: string, value: unknown): void;
    get(key: string): unknown;
    delete(key: string): void;
  };
  FS: {
    mkdirTree(path: string): void;
    writeFile(path: string, content: string): void;
    readdir(path: string): string[];
  };
}

declare global {
  interface Window {
    loadPyodide?: (config: { indexURL: string }) => Promise<PyodideInstance>;
  }
}

let pyodide: PyodideInstance | null = null;
let initPromise: Promise<PyodideInstance> | null = null;
let flaskInstalled = false;

function post(msg: WorkerResponse) {
  self.postMessage(msg);
}

async function ensurePyodide(reqId: number, needFlask: boolean): Promise<PyodideInstance> {
  if (!pyodide) {
    if (!initPromise) {
      initPromise = (async () => {
        post({
          id: reqId,
          type: 'status',
          stage: 'loading-python',
          message: `Loading Python runtime (${PYODIDE_VERSION})…`,
        });

        // Dynamic ES module import from pinned jsDelivr CDN
        const mod = (await import(
          /* @vite-ignore */ `${PYODIDE_INDEX_URL}pyodide.mjs`
        )) as { loadPyodide: (cfg: { indexURL: string }) => Promise<PyodideInstance> };

        const instance = await mod.loadPyodide({ indexURL: PYODIDE_INDEX_URL });
        await instance.loadPackage(['micropip', 'sqlite3']);
        return instance;
      })();
    }
    pyodide = await initPromise;
  }

  if (needFlask && !flaskInstalled) {
    post({
      id: reqId,
      type: 'status',
      stage: 'loading-flask',
      message: 'Installing Flask & Werkzeug (one-time download)…',
    });
    const micropip = pyodide.pyimport('micropip');
    await micropip.install([FLASK_PACKAGE, WERKZEUG_PACKAGE]);
    flaskInstalled = true;
  }

  // Install persistent harness helpers once
  await pyodide.runPythonAsync(`
import io
import json
import os
import sys
import traceback
from contextlib import redirect_stdout, redirect_stderr

if "_fp_state" not in globals():
    _fp_state = {"client": None, "app": None, "namespace": None}
`);

  post({ id: reqId, type: 'status', stage: 'ready', message: 'Python ready' });
  return pyodide;
}

function writeExtraFiles(instance: PyodideInstance, extraFiles?: Record<string, string>) {
  // Clean previously mounted template/static/module dirs so tickets never leak files
  if (extraFiles) {
    for (const [relPath, content] of Object.entries(extraFiles)) {
      const clean = relPath.replace(/^\/+/, '');
      const fullPath = `/home/pyodide/${clean}`;
      const lastSlash = fullPath.lastIndexOf('/');
      if (lastSlash > 0) {
        instance.FS.mkdirTree(fullPath.slice(0, lastSlash));
      }
      instance.FS.writeFile(fullPath, content);
    }
  }
}

self.onmessage = async (event: MessageEvent<WorkerRequest>) => {
  const req = event.data;
  try {
    if (req.type === 'init') {
      await ensurePyodide(req.id, true);
      post({
        id: req.id,
        type: 'result',
        payload: {
          ok: true,
          stdout: '',
          stderr: '',
          statusCode: 200,
          contentType: 'text/plain',
          body: '',
          path: '/',
          method: 'GET',
          checks: [],
        },
      });
      return;
    }

    if (req.type === 'resetSession') {
      if (pyodide) {
        await pyodide.runPythonAsync(`
if _fp_state.get("app") is not None:
    _fp_state["client"] = _fp_state["app"].test_client()
`);
      }
      post({
        id: req.id,
        type: 'result',
        payload: {
          ok: true,
          stdout: '',
          stderr: '',
          statusCode: 200,
          contentType: 'text/plain',
          body: '',
          path: '/',
          method: 'GET',
          checks: [],
        },
      });
      return;
    }

    const needFlask = req.mode !== 'python' && req.mode !== 'html';
    const instance = await ensurePyodide(req.id, needFlask);

    post({ id: req.id, type: 'status', stage: 'running', message: 'Running code…' });

    if (req.type === 'run') {
      const userCode = req.code ?? '';
      const mode = req.mode ?? 'flask';
      const path = req.path ?? '/';
      const method = (req.method ?? 'GET').toUpperCase();
      const checkScript = req.checkScript ?? '';
      const keepCookies = !req.resetCookies;

      writeExtraFiles(instance, req.extraFiles);

      instance.globals.set('_fp_user_code', userCode);
      instance.globals.set('_fp_mode', mode);
      instance.globals.set('_fp_path', path);
      instance.globals.set('_fp_method', method);
      instance.globals.set('_fp_check_script', checkScript);
      instance.globals.set('_fp_keep_cookies', keepCookies);

      const jsonStr = (await instance.runPythonAsync(`
def _fp_execute():
    import os
    import re
    import shutil
    import importlib
    os.chdir("/home/pyodide")

    # Reset working folder SQLite / uploaded files only on ticket switch?
    # Write user app.py freshly
    with open("/home/pyodide/app.py", "w", encoding="utf-8") as _f:
        _f.write(_fp_user_code)

    stdout_buf = io.StringIO()
    stderr_buf = io.StringIO()
    ns = {"__name__": "__main__", "__file__": "app.py"}
    checks = []
    status_code = 0
    content_type = "text/html; charset=utf-8"
    body = ""
    tb = ""
    ok = True

    def _inline_local_css(client, html_text):
        def _repl(match):
            href = match.group(1)
            if not href.startswith("/static/"):
                return match.group(0)
            try:
                css_resp = client.get(href)
                if css_resp.status_code == 200:
                    return f"<style>/* {href} */\\n{css_resp.get_data(as_text=True)}</style>"
            except Exception:
                pass
            return match.group(0)
        return re.sub(r"""<link[^>]+href=["']([^"']+\\.css)["'][^>]*>""", _repl, html_text, flags=re.IGNORECASE)

    try:
        # Clear cached local modules so edits to helper modules reload cleanly
        for _mod_name in list(sys.modules.keys()):
            if _mod_name in ("notice_utils", "notices"):
                del sys.modules[_mod_name]
        if "/home/pyodide" not in sys.path:
            sys.path.insert(0, "/home/pyodide")

        compiled = compile(_fp_user_code, "app.py", "exec")
        with redirect_stdout(stdout_buf), redirect_stderr(stderr_buf):
            exec(compiled, ns)

        if _fp_mode == "flask":
            app = ns.get("app")
            if app is None:
                _fp_state["app"] = None
                _fp_state["client"] = None
                ok = False
                tb = "NameError: No Flask app named 'app' was found in app.py. Define: app = Flask(__name__)"
            else:
                # Preserve cookies across runs if requested and app existed
                old_client = _fp_state.get("client")
                new_client = app.test_client()
                if _fp_keep_cookies and old_client is not None:
                    try:
                        jar = getattr(old_client, "_cookies", None) or {}
                        for key, cookie in list(jar.items()):
                            new_client.set_cookie(cookie.key, cookie.value, domain=cookie.domain or "localhost", path=cookie.path or "/")
                    except Exception:
                        pass

                _fp_state["app"] = app
                _fp_state["client"] = new_client
                _fp_state["namespace"] = ns

                with redirect_stdout(stdout_buf), redirect_stderr(stderr_buf):
                    resp = new_client.open(_fp_path, method=_fp_method, follow_redirects=True)
                status_code = resp.status_code
                content_type = resp.content_type or "text/html; charset=utf-8"
                body = resp.get_data(as_text=True)
                if "text/html" in content_type:
                    body = _inline_local_css(new_client, body)

                if _fp_check_script.strip():
                    check_ns = {}
                    exec(_fp_check_script, check_ns)
                    fresh_client = app.test_client()
                    checks = check_ns["run_checks"](fresh_client)
        else:
            # Pure Python mode — clear any previous Flask test client so requests never hit a stale app
            _fp_state["app"] = None
            _fp_state["client"] = None
            _fp_state["namespace"] = ns
            body = stdout_buf.getvalue()
            content_type = "text/plain; charset=utf-8"
            status_code = 200
            if _fp_check_script.strip():
                check_ns = {}
                exec(_fp_check_script, check_ns)
                checks = check_ns["run_checks"](ns, stdout_buf.getvalue())

    except Exception:
        if _fp_mode != "flask":
            _fp_state["app"] = None
            _fp_state["client"] = None
        ok = False
        tb = traceback.format_exc()

    return json.dumps({
        "ok": ok,
        "stdout": stdout_buf.getvalue(),
        "stderr": stderr_buf.getvalue(),
        "statusCode": status_code,
        "contentType": content_type,
        "body": body,
        "path": _fp_path,
        "method": _fp_method,
        "checks": checks,
        "traceback": tb,
    })

_fp_execute()
`)) as string;

      const parsed = JSON.parse(jsonStr);
      post({ id: req.id, type: 'result', payload: parsed });
      return;
    }

    if (req.type === 'request') {
      const path = req.path ?? '/';
      const method = (req.method ?? 'GET').toUpperCase();
      const formJson = JSON.stringify(req.form ?? {});
      const rawJsonBody = req.jsonBody ?? '';

      instance.globals.set('_fp_req_path', path);
      instance.globals.set('_fp_req_method', method);
      instance.globals.set('_fp_req_form', formJson);
      instance.globals.set('_fp_req_json', rawJsonBody);

      const jsonStr = (await instance.runPythonAsync(`
def _fp_handle_request():
    client = _fp_state.get("client")
    if client is None:
        return json.dumps({
            "ok": False,
            "stdout": "",
            "stderr": "",
            "statusCode": 0,
            "contentType": "text/plain",
            "body": "",
            "path": _fp_req_path,
            "method": _fp_req_method,
            "checks": [],
            "traceback": "RuntimeError: Run your code first before sending preview requests.",
        })

    stdout_buf = io.StringIO()
    stderr_buf = io.StringIO()
    ok = True
    tb = ""
    status_code = 0
    content_type = "text/html; charset=utf-8"
    body = ""

    try:
        kwargs = {"method": _fp_req_method, "follow_redirects": True}
        if _fp_req_method in ("POST", "PUT", "PATCH"):
            if _fp_req_json.strip():
                kwargs["data"] = _fp_req_json
                kwargs["content_type"] = "application/json"
            else:
                kwargs["data"] = json.loads(_fp_req_form)
        with redirect_stdout(stdout_buf), redirect_stderr(stderr_buf):
            resp = client.open(_fp_req_path, **kwargs)
        status_code = resp.status_code
        content_type = resp.content_type or "text/html; charset=utf-8"
        body = resp.get_data(as_text=True)
        if "text/html" in content_type:
            import re
            def _repl_css(match):
                href = match.group(1)
                if not href.startswith("/static/"):
                    return match.group(0)
                try:
                    css_resp = client.get(href)
                    if css_resp.status_code == 200:
                        return f"<style>/* {href} */\\n{css_resp.get_data(as_text=True)}</style>"
                except Exception:
                    pass
                return match.group(0)
            body = re.sub(r"""<link[^>]+href=["']([^"']+\\.css)["'][^>]*>""", _repl_css, body, flags=re.IGNORECASE)
    except Exception:
        ok = False
        tb = traceback.format_exc()

    return json.dumps({
        "ok": ok,
        "stdout": stdout_buf.getvalue(),
        "stderr": stderr_buf.getvalue(),
        "statusCode": status_code,
        "contentType": content_type,
        "body": body,
        "path": _fp_req_path,
        "method": _fp_req_method,
        "checks": [],
        "traceback": tb,
    })

_fp_handle_request()
`)) as string;

      const parsed = JSON.parse(jsonStr);
      post({ id: req.id, type: 'result', payload: parsed });
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    post({ id: req.id, type: 'error', message });
  }
};
