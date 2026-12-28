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
    const escape = (val: string) => `"${val.replaceAll('"', '""')}"`;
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
      className="mt-12 rounded-lg border border-[#29333D] bg-[#151C23]/95 p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 id="portfolio-heading" className="font-serif text-[22px] font-semibold text-[#EEF2F5]">
            Saved capability calls
          </h2>
          <p className="mt-1 text-[14px] text-[#9EB0C0]">
            Stored locally in your browser. Click any row to load it back onto the matrix.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {entries.length > 0 && (
            <>
              <button
                type="button"
                onClick={handleCopySummary}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#323E4B] bg-[#1C252E] px-3 py-2 text-[13px] font-medium text-[#DCE4EC] hover:border-[#4A5969] hover:bg-[#232E39] transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4C65A]"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#3CA99E]" />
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
                className="inline-flex items-center gap-1.5 rounded-md border border-[#323E4B] bg-[#1C252E] px-3 py-2 text-[13px] font-medium text-[#DCE4EC] hover:border-[#4A5969] hover:bg-[#232E39] transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4C65A]"
              >
                <Download className="h-3.5 w-3.5" />
                Export CSV
              </button>
            </>
          )}
          <button
            type="button"
            onClick={onOpenSave}
            className="rounded-md bg-[#E8AA3A] px-3.5 py-2 text-[13px] font-semibold text-[#12181E] hover:bg-[#F4C65A] transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4C65A]"
          >
            Save current call
          </button>
        </div>
      </div>

      {/* Interactive filter segmented control */}
      {entries.length > 0 && (
        <div
          role="tablist"
          aria-label="Filter saved calls by decision"
          className="mt-5 inline-flex flex-wrap items-center gap-1 rounded-md border border-[#26303A] bg-[#12181E] p-1"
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
                className={`rounded px-3 py-1.5 text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4C65A] ${
                  active
                    ? 'bg-[#25303C] text-[#EEF2F5]'
                    : 'text-[#8E9FB0] hover:text-[#DCE4EC]'
                }`}
              >
                {tab.label} ({counts[tab.key]})
              </button>
            );
          })}
        </div>
      )}

      {entries.length === 0 ? (
        <div className="mt-5 rounded-md border border-dashed border-[#2F3B47] bg-[#131A21] px-5 py-8 text-center">
          <p className="text-[14px] font-medium text-[#DCE4EC]">No capabilities saved yet</p>
          <p className="mx-auto mt-1 max-w-md text-[13px] text-[#8E9FB0]">
            Position the dials above for an AI initiative you are considering, then save it with
            one named owner to compare calls side by side.
          </p>
        </div>
      ) : filtered.length === 0 ? (
        <p className="mt-5 py-6 text-[13px] text-[#8E9FB0]">
          No saved capabilities match this filter under the current boundaries.
        </p>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left text-[13px]">
            <thead>
              <tr className="border-b border-[#26303A] text-[12px] font-medium text-[#8E9FB0]">
                <th className="py-2.5 pr-4 font-medium">Capability</th>
                <th className="py-2.5 px-3 font-medium">Call</th>
                <th className="py-2.5 px-3 font-medium">Scores</th>
                <th className="py-2.5 px-3 font-medium">Leader owner</th>
                <th className="py-2.5 pl-3 text-right font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#222C36]">
              {filtered.map((item) => {
                const meta = VERDICT_META[item.currentDecision];
                return (
                  <tr
                    key={item.id}
                    className="group hover:bg-[#1B242E] transition-colors"
                  >
                    <td className="py-3 pr-4">
                      <button
                        type="button"
                        onClick={() => onLoadEntry(item)}
                        className="text-left font-medium text-[#EEF2F5] hover:text-[#F4C65A] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4C65A] rounded"
                      >
                        {item.name}
                      </button>
                      {item.note && (
                        <p className="mt-0.5 max-w-[360px] truncate text-[12px] text-[#8E9FB0]">
                          {item.note}
                        </p>
                      )}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <span
                        className="font-mono text-[12px] font-medium"
                        style={{ color: meta.accentColor }}
                      >
                        {meta.title}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-mono text-[12px] text-[#B7C4D1] whitespace-nowrap tabular-nums">
                      {item.differentiation} / {item.control}
                    </td>
                    <td className="py-3 px-3 text-[#C5D1DD] whitespace-nowrap">
                      {item.owner || 'Unassigned'}
                    </td>
                    <td className="py-3 pl-3 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onDeleteEntry(item.id)}
                        aria-label={`Remove ${item.name}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded text-[#8E9FB0] hover:bg-[#2C2024] hover:text-[#F09A9A] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4C65A]"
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
