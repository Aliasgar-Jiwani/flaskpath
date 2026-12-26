import type { CheckResult, HtmlCheckRule, RunResult } from '../types/curriculum';

export function runHtmlTicket(code: string, rules: HtmlCheckRule[], path = '/index.html'): RunResult {
  const parser = new DOMParser();
  const doc = parser.parseFromString(code, 'text/html');
  const low = code.toLowerCase();

  const checks: CheckResult[] = rules.map((rule) => {
    let passed = true;

    if (rule.selector) {
      const found = doc.querySelectorAll(rule.selector).length;
      passed = passed && found >= (rule.minCount ?? 1);
    }
    if (rule.contains) {
      passed = passed && low.includes(rule.contains.toLowerCase());
    }
    if (rule.containsAll) {
      passed = passed && rule.containsAll.every((s) => low.includes(s.toLowerCase()));
    }
    if (rule.regex) {
      try {
        const re = new RegExp(rule.regex, 'is');
        passed = passed && re.test(code);
      } catch {
        passed = false;
      }
    }

    return {
      id: rule.id,
      label: rule.label,
      passed,
      detail: passed ? 'Passed.' : rule.failDetail,
    };
  });

  return {
    ok: true,
    stdout: '',
    stderr: '',
    statusCode: 200,
    contentType: 'text/html; charset=utf-8',
    body: code,
    path,
    method: 'GET',
    checks,
  };
}
