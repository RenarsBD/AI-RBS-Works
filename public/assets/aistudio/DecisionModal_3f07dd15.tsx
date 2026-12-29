import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  CONSEQUENCE_LABELS,
  DecisionExample,
  evaluatePlacement,
  REVERSIBILITY_LABELS,
} from '@/src/lib/delegation';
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

  const handleSubmit = (e: React.FormEvent) => {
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
      editingDecision?.id
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="decision-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-xl border border-[#2C3E44] bg-[#11191C] text-[#EFF4F5] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-[#223035]">
          <h2 id="decision-modal-title" className="font-display font-semibold text-lg">
            {editingDecision ? 'Edit decision' : 'Add decision to ladder'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 text-[#82979C] hover:text-[#EFF4F5] rounded-md transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1FCAC2]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="space-y-4">
            <div>
              <label htmlFor="decision-title" className="block text-xs font-medium text-[#C1CFD2] mb-1.5">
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
                className="w-full rounded-lg border border-[#2A3B42] bg-[#0B1113] px-3.5 py-2.5 text-sm text-[#EFF4F5] placeholder:text-[#60757A] focus:outline-none focus:border-[#1FCAC2] focus:ring-1 focus:ring-[#1FCAC2]"
              />
              {error && <p className="mt-1.5 text-xs text-[#F87171]">{error}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="decision-domain" className="block text-xs font-medium text-[#C1CFD2] mb-1.5">
                  Team or domain
                </label>
                <input
                  id="decision-domain"
                  type="text"
                  maxLength={40}
                  value={domain}
                  onChange={(e) => setDomain(e.target.value)}
                  placeholder="e.g., Procurement, Finance"
                  className="w-full rounded-lg border border-[#2A3B42] bg-[#0B1113] px-3.5 py-2.5 text-sm text-[#EFF4F5] placeholder:text-[#60757A] focus:outline-none focus:border-[#1FCAC2] focus:ring-1 focus:ring-[#1FCAC2]"
                />
              </div>

              <div>
                <label htmlFor="decision-owner" className="block text-xs font-medium text-[#C1CFD2] mb-1.5">
                  Accountable owner
                </label>
                <input
                  id="decision-owner"
                  type="text"
                  maxLength={60}
                  value={accountableOwner}
                  onChange={(e) => setAccountableOwner(e.target.value)}
                  placeholder="e.g., VP Finance, Legal Counsel"
                  className="w-full rounded-lg border border-[#2A3B42] bg-[#0B1113] px-3.5 py-2.5 text-sm text-[#EFF4F5] placeholder:text-[#60757A] focus:outline-none focus:border-[#1FCAC2] focus:ring-1 focus:ring-[#1FCAC2]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="decision-summary" className="block text-xs font-medium text-[#C1CFD2] mb-1.5">
                Brief context
              </label>
              <textarea
                id="decision-summary"
                rows={2}
                maxLength={220}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="What happens if this decision is wrong, and who owns the outcome?"
                className="w-full rounded-lg border border-[#2A3B42] bg-[#0B1113] px-3.5 py-2 text-sm text-[#EFF4F5] placeholder:text-[#60757A] resize-none focus:outline-none focus:border-[#1FCAC2] focus:ring-1 focus:ring-[#1FCAC2]"
              />
            </div>
          </div>

          {/* Inline quick lever tuning */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[#1E2B30]">
            <div>
              <div className="flex items-baseline justify-between mb-1.5">
                <label htmlFor="modal-consequence" className="text-xs font-medium text-[#C1CFD2]">
                  Consequence
                </label>
                <span className="font-mono text-xs text-[#1FCAC2] tabular-nums">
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
                className="w-full accent-[#1FCAC2] cursor-pointer"
              />
            </div>

            <div>
              <div className="flex items-baseline justify-between mb-1.5">
                <label htmlFor="modal-reversibility" className="text-xs font-medium text-[#C1CFD2]">
                  Reversibility
                </label>
                <span className="font-mono text-xs text-[#1FCAC2] tabular-nums">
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
                className="w-full accent-[#1FCAC2] cursor-pointer"
              />
            </div>
          </div>

          <label className="flex items-start gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={legitimacyOverride}
              onChange={(e) => setLegitimacyOverride(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-[#33484F] bg-[#0B1113] accent-[#1FCAC2] cursor-pointer"
            />
            <span className="text-xs text-[#9DB0B4] leading-relaxed">
              Legitimacy requires a human final call (forces Never-delegate).
            </span>
          </label>

          {/* Live scored preview */}
          <div
            className="flex items-center justify-between gap-3 rounded-lg px-4 py-3 border"
            style={{
              backgroundColor: placement.rung.bgHex,
              color: placement.rung.textHex,
              borderColor: placement.rung.borderHex,
            }}
          >
            <div className="flex items-center gap-2.5">
              <RungIcon rungId={placement.rung.id} className="w-4 h-4 shrink-0" />
              <span className="font-display font-bold text-sm">{placement.rung.label}</span>
            </div>
            <span className="font-mono text-xs opacity-85 tabular-nums">
              {placement.consequenceLabel} · {placement.reversibilityLabel}
            </span>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-[#9DB0B4] hover:text-[#EFF4F5] transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-semibold rounded-lg bg-[#1FCAC2] text-[#061E1D] hover:bg-[#3BD8D1] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EFF4F5]"
            >
              {editingDecision ? 'Update decision' : 'Save decision'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
