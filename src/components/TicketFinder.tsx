import { useEffect, useMemo, useRef, useState } from 'react';
import { Search } from 'lucide-react';
import { UNITS } from '../content/units';
import { navigate } from '../lib/router';
import { STATUS_LABEL, ticketStatus } from '../lib/progress';
import type { AppState } from '../types/curriculum';
import { Dialog } from './Dialog';

interface FinderItem {
  href: string;
  title: string;
  where: string;
  status?: string;
  search: string;
}

interface TicketFinderProps {
  open: boolean;
  state: AppState;
  onClose: () => void;
}

export function TicketFinder({ open, state, onClose }: TicketFinderProps) {
  return (
    <Dialog open={open} onClose={onClose} label="Find a ticket or page" className="finder">
      <FinderBody state={state} onClose={onClose} />
    </Dialog>
  );
}

function FinderBody({ state, onClose }: { state: AppState; onClose: () => void }) {
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLUListElement | null>(null);

  const items = useMemo<FinderItem[]>(() => {
    const list: Array<Omit<FinderItem, 'search'>> = [];
    for (const unit of UNITS) {
      for (const t of unit.tickets) {
        list.push({
          href: `/ticket/${t.id}`,
          title: t.title,
          where: `${unit.roman}, ticket ${t.order}${t.isBugClinic ? ' (bug clinic)' : ''}`,
          status: STATUS_LABEL[ticketStatus(state, t.id)],
        });
      }
    }
    for (const unit of UNITS) {
      list.push({ href: `/unit/${unit.id}`, title: `${unit.roman}: ${unit.shortTitle}`, where: 'Unit page' });
      list.push({ href: `/revise/${unit.id}`, title: `${unit.roman} notes and quiz`, where: 'Exam revision' });
    }
    list.push(
      { href: '/compare/django', title: 'Django vs Flask', where: 'Syllabus reading' },
      { href: '/compare/mysql', title: 'MySQL vs SQLite', where: 'Syllabus reading' },
      { href: '/playground', title: 'Playground', where: 'Free coding' },
      { href: '/progress', title: 'Progress and report', where: 'Your work' },
      { href: '/help', title: 'Help, common errors and glossary', where: 'Help' },
    );
    return list.map((item) => ({
      ...item,
      search: `${item.title} ${item.where} ${item.href.split('/').pop() ?? ''}`.toLowerCase(),
    }));
  }, [state]);

  const results = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    return items.filter((item) => words.every((w) => item.search.includes(w)));
  }, [items, query]);

  useEffect(() => {
    listRef.current?.children[active]?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const go = (item: FinderItem | undefined) => {
    if (!item) return;
    onClose();
    navigate(item.href);
  };

  return (
    <div className="finder-body">
      <div className="finder-field">
        <Search size={20} aria-hidden="true" />
        <input
          type="text"
          autoFocus
          role="combobox"
          aria-expanded="true"
          aria-controls="finder-results"
          aria-activedescendant={results[active] ? `finder-${active}` : undefined}
          aria-label="Find a ticket or page"
          placeholder="Try login, cookies or u2-5"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
          }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') {
              e.preventDefault();
              setActive((i) => Math.min(i + 1, results.length - 1));
            } else if (e.key === 'ArrowUp') {
              e.preventDefault();
              setActive((i) => Math.max(i - 1, 0));
            } else if (e.key === 'Enter') {
              e.preventDefault();
              go(results[active]);
            }
          }}
        />
        <button type="button" className="btn btn-quiet" onClick={onClose}>
          Close
        </button>
      </div>

      {results.length === 0 ? (
        <p className="finder-empty">
          Nothing matches “{query}”. Try a topic such as forms, cookies or SQL.
        </p>
      ) : (
        <ul id="finder-results" className="finder-list" role="listbox" aria-label="Results" ref={listRef}>
          {results.map((item, i) => (
            <li
              key={item.href}
              id={`finder-${i}`}
              role="option"
              aria-selected={i === active}
              className="finder-item"
              onMouseMove={() => setActive(i)}
              onClick={() => go(item)}
            >
              <span className="finder-title">{item.title}</span>
              <span className="finder-where">{item.where}</span>
              {item.status && item.status !== STATUS_LABEL.new && (
                <span className={`finder-status ${item.status === STATUS_LABEL.started ? 'is-started' : ''}`}>{item.status}</span>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
