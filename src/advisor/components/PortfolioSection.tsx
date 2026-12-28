import { useState } from 'react';
import { Check, Copy, Download, Trash2 } from 'lucide-react';
import { VERDICT_META, evaluateDecision } from '../data/framework';
import type { DecisionCall, SavedCapability, ThresholdConfig } from '../types';

interface PortfolioSectionProps {
  entries: SavedCapability[];
  thresholds: ThresholdConfig;
  onLoadEntry: (entry: SavedCapability) => void;
  onDeleteEntry: (id: string) => void;
  onOpenSave: () => void;
}

type FilterOption = 'all' | DecisionCall;

export function PortfolioSection({
  entries,
  thresholds,
  onLoadEntry,
  onDeleteEntry,
  onOpenSave,
}: PortfolioSectionProps) {
  const [filter, setFilter] = useState<FilterOption>('all');
  const [copied, setCopied] = useState(false);

  const enriched = entries.map((entry) => ({
    ...entry,
    currentDecision: evaluateDecision(entry.differentiation, entry.control, thresholds),
  }));

  const filtered =
    filter === 'all' ? enriched : enriched.filter((e) => e.currentDecision === filter);

  const counts = {
    all: enriched.length,
    build: enriched.filter((e) => e.currentDecision === 'build').length,
    buy: enriched.filter((e) => e.currentDecision === 'buy').length,
    partner: enriched.filter((e) => e.currentDecision === 'partner').length,
  };

  const handleCopySummary = async () => {
    if (enriched.length === 0) return;
    const lines = [
      'AI Build, Buy, or Partner — Saved Portfolio',
      `Boundaries: Build >= ${thresholds.differentiation}/100 · Partner >= ${thresholds.control}/100 control`,
      '',
      ...enriched.map(
        (item) =>
          `- ${item.name} → ${VERDICT_META[item.currentDecision].title} (Diff ${item.differentiation}/100, Control ${item.control}/100) · Owner: ${item.owner || 'Unassigned'}${item.note ? ` — ${item.note}` : ''}`,
      ),
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable in restricted context
    }
  };

  const handleExportCsv = () => {
    if (enriched.length === 0) return;
    const escape = (val: string) => {
      const safe = /^[=+\-@\t\r]/.test(val) ? `'${val}` : val;
      return `"${safe.replaceAll('"', '""')}"`;
    };
    const header = ['Capability', 'Call', 'Differentiation', 'Control Need', 'Owner', 'Notes'];
    const rows = enriched.map((item) => [
      escape(item.name),
      escape(VERDICT_META[item.currentDecision].title),
      String(item.differentiation),
      String(item.control),
      escape(item.owner),
      escape(item.note),
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'ai-build-buy-partner-calls.csv';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <section
      id="portfolio"
      aria-labelledby="portfolio-heading"
      className="glass-panel mt-8 rounded-[22px] p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 id="portfolio-heading" className="font-display text-[22px] font-bold text-ink">
            Saved capability calls
          </h2>
          <p className="mt-1 text-[14px] text-ink-muted">
            Stored locally in your browser. Click any row to load it back onto the matrix.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {entries.length > 0 && (
            <>
              <button
                type="button"
                onClick={handleCopySummary}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#7CCFC8] bg-white/85 px-3 py-2 text-[13px] font-semibold text-ink hover:bg-white transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#077A7F]" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copy summary
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#7CCFC8] bg-white/85 px-3 py-2 text-[13px] font-semibold text-ink hover:bg-white transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
              >
                <Download className="h-3.5 w-3.5" />
                Export CSV
              </button>
            </>
          )}
          <button
            type="button"
            onClick={onOpenSave}
            className="rounded-lg bg-[#077A7F] px-3.5 py-2 text-[13px] font-semibold text-white hover:bg-[#08686E] transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
          >
            Save current call
          </button>
        </div>
      </div>

      {entries.length > 0 && (
        <div
          role="tablist"
          aria-label="Filter saved calls by decision"
          className="mt-5 inline-flex flex-wrap items-center gap-1 rounded-xl border border-[#A5DDD7] bg-white/60 p-1"
        >
          {(
            [
              { key: 'all', label: 'All' },
              { key: 'build', label: 'Build' },
              { key: 'partner', label: 'Partner' },
              { key: 'buy', label: 'Buy' },
            ] as const
          ).map((tab) => {
            const active = filter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(tab.key)}
                className={`rounded-lg px-3 py-1.5 text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                  active
                    ? 'bg-[#077A7F] text-white shadow-sm'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                {tab.label} ({counts[tab.key]})
              </button>
            );
          })}
        </div>
      )}

      {entries.length === 0 ? (
        <div className="mt-5 rounded-xl border border-dashed border-[#077A7F]/35 bg-white/45 px-5 py-8 text-center">
          <p className="text-[14px] font-semibold text-ink">No capabilities saved yet</p>
          <p className="mx-auto mt-1 max-w-md text-[13px] text-ink-muted">
            Position the dials above for an AI initiative you are considering, then save it with
            one named owner to compare calls side by side.
          </p>
        </div>
      ) : filtered.length === 0 ? (
        <p className="mt-5 py-6 text-[13px] text-ink-muted">
          No saved capabilities match this filter under the current boundaries.
        </p>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left text-[13px]">
            <thead>
              <tr className="border-b border-[#06343C]/12 text-[12px] font-semibold text-accent-deep">
                <th className="py-2.5 pr-4">Capability</th>
                <th className="py-2.5 px-3">Call</th>
                <th className="py-2.5 px-3">Scores</th>
                <th className="py-2.5 px-3">Leader owner</th>
                <th className="py-2.5 pl-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#06343C]/10">
              {filtered.map((item) => {
                const meta = VERDICT_META[item.currentDecision];
                return (
                  <tr
                    key={item.id}
                    className="group hover:bg-white/55 transition-colors"
                  >
                    <td className="py-3 pr-4">
                      <button
                        type="button"
                        onClick={() => onLoadEntry(item)}
                        className="text-left font-semibold text-ink hover:text-[#077A7F] transition-colors cursor-pointer"
                      >
                        {item.name}
                      </button>
                      {item.note && (
                        <p className="mt-0.5 max-w-[360px] truncate text-[12px] text-ink-muted">
                          {item.note}
                        </p>
                      )}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <span
                        className="font-mono text-[12px] font-semibold"
                        style={{ color: meta.accentColor }}
                      >
                        {meta.title}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-mono text-[12px] text-ink-muted whitespace-nowrap tabular-nums">
                      {item.differentiation} / {item.control}
                    </td>
                    <td className="py-3 px-3 text-ink whitespace-nowrap">
                      {item.owner || 'Unassigned'}
                    </td>
                    <td className="py-3 pl-3 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onDeleteEntry(item.id)}
                        aria-label={`Remove ${item.name}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink-muted hover:bg-[#FEECEC] hover:text-[#B42318] transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
