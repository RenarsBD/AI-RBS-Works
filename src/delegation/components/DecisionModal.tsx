import { CSSProperties, FormEvent, useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  CONSEQUENCE_LABELS,
  DecisionExample,
  evaluatePlacement,
  REVERSIBILITY_LABELS,
} from '../lib/delegation';
import { RungIcon } from './RungIcon';

interface DecisionModalProps {
  isOpen: boolean;
  editingDecision: DecisionExample | null;
  initialConsequence: number;
  initialReversibility: number;
  initialLegitimacyOverride: boolean;
  onClose: () => void;
  onSave: (decision: Omit<DecisionExample, 'id' | 'isCustom'>, existingId?: string) => void;
}

export function DecisionModal({
  isOpen,
  editingDecision,
  initialConsequence,
  initialReversibility,
  initialLegitimacyOverride,
  onClose,
  onSave,
}: DecisionModalProps) {
  const [title, setTitle] = useState('');
  const [domain, setDomain] = useState('');
  const [accountableOwner, setAccountableOwner] = useState('');
  const [summary, setSummary] = useState('');
  const [consequence, setConsequence] = useState(initialConsequence);
  const [reversibility, setReversibility] = useState(initialReversibility);
  const [legitimacyOverride, setLegitimacyOverride] = useState(initialLegitimacyOverride);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (editingDecision) {
      setTitle(editingDecision.title);
      setDomain(editingDecision.domain);
      setAccountableOwner(editingDecision.accountableOwner ?? '');
      setSummary(editingDecision.summary);
      setConsequence(editingDecision.consequence);
      setReversibility(editingDecision.reversibility);
      setLegitimacyOverride(Boolean(editingDecision.legitimacyOverride));
    } else {
      setTitle('');
      setDomain('');
      setAccountableOwner('');
      setSummary('');
      setConsequence(initialConsequence);
      setReversibility(initialReversibility);
      setLegitimacyOverride(initialLegitimacyOverride);
    }
    setError('');
  }, [isOpen, editingDecision, initialConsequence, initialReversibility, initialLegitimacyOverride]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const placement = evaluatePlacement(consequence, reversibility, legitimacyOverride);
  const consPct = (consequence / 3) * 100;
  const revPct = (reversibility / 3) * 100;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Enter a short title for this decision.');
      return;
    }
    onSave(
      {
        title: title.trim(),
        domain: domain.trim() || 'Operations',
        accountableOwner: accountableOwner.trim() || 'Unassigned',
        summary:
          summary.trim() ||
          `Scored ${placement.consequenceLabel.toLowerCase()} consequence and ${placement.reversibilityLabel.toLowerCase()} reversibility.`,
        consequence,
        reversibility,
        legitimacyOverride,
      },
      editingDecision?.id,
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#013B42]/55 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="decision-modal-title"
      onClick={onClose}
    >
      <div
        className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-[22px] border border-white/80 bg-[#F4FCFB] text-ink shadow-[0_24px_60px_rgba(1,40,48,0.42)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-[#06343C]/12 px-6 py-4">
          <h2 id="decision-modal-title" className="font-display text-lg font-bold text-ink">
            {editingDecision ? 'Edit decision' : 'Add decision to ladder'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="cursor-pointer rounded-full p-1.5 text-ink-muted transition-colors hover:bg-white hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          <div className="space-y-4">
            <div>
              <label htmlFor="decision-title" className="mb-1.5 block text-xs font-semibold text-ink">
                Decision title
              </label>
              <input
                id="decision-title"
                type="text"
                autoFocus
                maxLength={80}
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (error) setError('');
                }}
                placeholder="e.g., Approve vendor renewal contracts"
                className="w-full rounded-xl border border-[#06343C]/18 bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/60 focus:border-[#077A7F] focus:outline-none focus:ring-2 focus:ring-[#077A7F]/25"
              />
              {error && <p className="mt-1.5 text-xs font-medium text-red-700">{error}</p>}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="decision-domain"
                  className="mb-1.5 block text-xs font-semibold text-ink"
                >
                  Team or domain
                </label>
                <input
                  id="decision-domain"
                  type="text"
                  maxLength={40}
                  value={domain}
                  onChange={(e) => setDomain(e.target.value)}
                  placeholder="e.g., Procurement, Finance"
                  className="w-full rounded-xl border border-[#06343C]/18 bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/60 focus:border-[#077A7F] focus:outline-none focus:ring-2 focus:ring-[#077A7F]/25"
                />
              </div>

              <div>
                <label
                  htmlFor="decision-owner"
                  className="mb-1.5 block text-xs font-semibold text-ink"
                >
                  Accountable owner
                </label>
                <input
                  id="decision-owner"
                  type="text"
                  maxLength={60}
                  value={accountableOwner}
                  onChange={(e) => setAccountableOwner(e.target.value)}
                  placeholder="e.g., VP Finance, Legal Counsel"
                  className="w-full rounded-xl border border-[#06343C]/18 bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/60 focus:border-[#077A7F] focus:outline-none focus:ring-2 focus:ring-[#077A7F]/25"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="decision-summary"
                className="mb-1.5 block text-xs font-semibold text-ink"
              >
                Brief context
              </label>
              <textarea
                id="decision-summary"
                rows={2}
                maxLength={220}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="What happens if this decision is wrong, and who owns the outcome?"
                className="w-full resize-none rounded-xl border border-[#06343C]/18 bg-white px-3.5 py-2 text-sm text-ink placeholder:text-ink-muted/60 focus:border-[#077A7F] focus:outline-none focus:ring-2 focus:ring-[#077A7F]/25"
              />
            </div>
          </div>

          {/* Inline quick lever tuning */}
          <div className="grid grid-cols-1 gap-4 border-t border-[#06343C]/12 pt-3 sm:grid-cols-2">
            <div>
              <div className="mb-1 flex items-baseline justify-between">
                <label htmlFor="modal-consequence" className="text-xs font-semibold text-ink">
                  Consequence
                </label>
                <span className="font-mono text-xs font-semibold tabular-nums text-[#064E54]">
                  {CONSEQUENCE_LABELS[placement.consequenceIndex]}
                </span>
              </div>
              <input
                id="modal-consequence"
                type="range"
                min={0}
                max={3}
                step={0.05}
                value={consequence}
                onChange={(e) => setConsequence(parseFloat(e.target.value))}
                style={{ '--slider-percent': `${consPct}%` } as CSSProperties}
                className="lens-slider"
              />
            </div>

            <div>
              <div className="mb-1 flex items-baseline justify-between">
                <label htmlFor="modal-reversibility" className="text-xs font-semibold text-ink">
                  Reversibility
                </label>
                <span className="font-mono text-xs font-semibold tabular-nums text-[#064E54]">
                  {REVERSIBILITY_LABELS[placement.reversibilityIndex]}
                </span>
              </div>
              <input
                id="modal-reversibility"
                type="range"
                min={0}
                max={3}
                step={0.05}
                value={reversibility}
                onChange={(e) => setReversibility(parseFloat(e.target.value))}
                style={{ '--slider-percent': `${revPct}%` } as CSSProperties}
                className="lens-slider"
              />
            </div>
          </div>

          <label className="flex cursor-pointer select-none items-start gap-2.5">
            <input
              type="checkbox"
              checked={legitimacyOverride}
              onChange={(e) => setLegitimacyOverride(e.target.checked)}
              className="mt-0.5 h-4 w-4 cursor-pointer rounded border-[#06343C]/30 bg-white accent-[#077A7F]"
            />
            <span className="text-xs leading-relaxed text-ink-muted">
              Legitimacy requires a human final call (forces Never-delegate).
            </span>
          </label>

          {/* Live scored preview */}
          <div
            className="flex items-center justify-between gap-3 rounded-xl border px-4 py-3"
            style={{
              backgroundColor: placement.rung.bgHex,
              color: placement.rung.textHex,
              borderColor: placement.rung.borderHex,
            }}
          >
            <div className="flex items-center gap-2.5">
              <RungIcon rungId={placement.rung.id} className="h-4 w-4 shrink-0" />
              <span className="font-display text-sm font-bold">{placement.rung.label}</span>
            </div>
            <span className="font-mono text-xs tabular-nums opacity-90">
              {placement.consequenceLabel} · {placement.reversibilityLabel}
            </span>
          </div>

          <div className="flex items-center justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-full px-4 py-2 text-xs font-semibold text-ink-muted transition-colors hover:bg-white hover:text-ink"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="cursor-pointer rounded-full bg-[#064E54] px-5 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#077A7F]"
            >
              {editingDecision ? 'Update decision' : 'Save decision'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
