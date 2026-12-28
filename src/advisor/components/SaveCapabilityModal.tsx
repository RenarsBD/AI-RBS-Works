import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { VERDICT_META } from '../data/framework';
import type { DecisionCall } from '../types';

interface SaveCapabilityModalProps {
  isOpen: boolean;
  differentiation: number;
  control: number;
  decision: DecisionCall;
  initialName: string;
  initialOwner: string;
  initialNote: string;
  onClose: () => void;
  onSave: (payload: { name: string; owner: string; note: string }) => void;
}

export function SaveCapabilityModal({
  isOpen,
  differentiation,
  control,
  decision,
  initialName,
  initialOwner,
  initialNote,
  onClose,
  onSave,
}: SaveCapabilityModalProps) {
  const [name, setName] = useState(initialName);
  const [owner, setOwner] = useState(initialOwner);
  const [note, setNote] = useState(initialNote);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setName(initialName);
      setOwner(initialOwner);
      setNote(initialNote);
      setError('');
    }
  }, [isOpen, initialName, initialOwner, initialNote]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const meta = VERDICT_META[decision];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('Enter a capability name so leaders can identify this call.');
      return;
    }
    onSave({
      name: trimmedName,
      owner: owner.trim(),
      note: note.trim(),
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="save-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#013840]/55 p-4 backdrop-blur-[3px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-[460px] rounded-[22px] border border-[#A5DDD7] bg-[#F4FCFB] p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="save-modal-title" className="font-display text-[22px] font-bold text-ink">
              Save capability call
            </h2>
            <p className="mt-1 font-mono text-[12px] text-ink-muted tabular-nums">
              <span className="font-semibold" style={{ color: meta.accentColor }}>
                {meta.title}
              </span>{' '}
              · Diff {differentiation}/100 · Control {control}/100
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink-muted hover:bg-[#077A7F]/10 hover:text-ink transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="cap-name" className="block text-[13px] font-semibold text-ink">
              Capability name
            </label>
            <input
              id="cap-name"
              type="text"
              autoFocus
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError('');
              }}
              placeholder="e.g. Claims triage assistant"
              className="mt-1.5 w-full rounded-xl border border-[#7CCFC8] bg-white px-3 py-2 text-[14px] text-ink placeholder-[#5F8086] focus:border-[#077A7F] focus:outline-none focus:ring-2 focus:ring-[#077A7F]/20"
            />
            {error && <p className="mt-1 text-[12px] font-medium text-[#B42318]">{error}</p>}
          </div>

          <div>
            <label htmlFor="cap-owner" className="block text-[13px] font-semibold text-ink">
              Accountable leader
            </label>
            <input
              id="cap-owner"
              type="text"
              value={owner}
              onChange={(e) => setOwner(e.target.value)}
              placeholder={`e.g. ${meta.typicalOwner}`}
              className="mt-1.5 w-full rounded-xl border border-[#7CCFC8] bg-white px-3 py-2 text-[14px] text-ink placeholder-[#5F8086] focus:border-[#077A7F] focus:outline-none focus:ring-2 focus:ring-[#077A7F]/20"
            />
          </div>

          <div>
            <label htmlFor="cap-note" className="block text-[13px] font-semibold text-ink">
              Decision rationale (optional)
            </label>
            <textarea
              id="cap-note"
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Short note on why this capability lands here."
              className="mt-1.5 w-full resize-none rounded-xl border border-[#7CCFC8] bg-white px-3 py-2 text-[14px] text-ink placeholder-[#5F8086] focus:border-[#077A7F] focus:outline-none focus:ring-2 focus:ring-[#077A7F]/20"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg px-4 py-2 text-[13px] font-semibold text-ink-muted hover:bg-[#077A7F]/10 hover:text-ink transition-colors cursor-pointer min-h-[40px]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#077A7F] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[#08686E] transition-colors cursor-pointer min-h-[40px]"
            >
              Save locally
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
