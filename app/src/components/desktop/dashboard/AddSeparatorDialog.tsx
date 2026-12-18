import { FormEvent, useCallback, useRef, useState } from 'react';
import { SeparatorHorizontal, X } from 'lucide-react';
import { useModalFocus } from '../../../hooks/useModalFocus';
import i18n from '../../../i18n';

interface AddSeparatorDialogProps {
    onClose: () => void;
    onAdd: (title: string) => Promise<void>;
}

/** Asks for a section title; the caller sends it as a `[TD] title` message. */
export function AddSeparatorDialog({ onClose, onAdd }: AddSeparatorDialogProps) {
    const [title, setTitle] = useState('');
    const [saving, setSaving] = useState(false);
    const panelRef = useRef<HTMLFormElement>(null);
    const close = useCallback(onClose, [onClose]);
    useModalFocus(panelRef, close);

    const submit = async (event: FormEvent) => {
        event.preventDefault();
        const clean = title.trim();
        if (!clean || saving) return;
        setSaving(true);
        try {
            await onAdd(clean);
            onClose();
        } catch {
            // The caller reports the error; the dialog stays open for a retry.
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[210] flex items-center justify-center bg-app-overlay p-4 backdrop-blur-sm" onMouseDown={onClose}>
            <form ref={panelRef} role="dialog" aria-modal="true" aria-labelledby="add-separator-title" tabIndex={-1} onSubmit={submit} onMouseDown={(event) => event.stopPropagation()} className="quiet-raised w-[min(440px,calc(100vw-2rem))] overflow-hidden">
                <header className="flex items-center justify-between border-b border-app-border-subtle px-5 py-4">
                    <h2 id="add-separator-title" className="flex items-center gap-2 text-base font-semibold text-app-text"><SeparatorHorizontal className="h-4 w-4 text-app-accent" />Add separator</h2>
                    <button type="button" onClick={onClose} className="quiet-control p-2 text-app-text-secondary hover:text-app-text" aria-label={i18n.t('common.close')}><X className="h-4 w-4" /></button>
                </header>
                <div className="space-y-3 p-5">
                    <label className="block text-sm font-medium text-app-text">
                        Title
                        <input autoFocus data-modal-autofocus value={title} onChange={(event) => setTitle(event.target.value)} maxLength={120} placeholder="e.g. Trip 2" className="quiet-control mt-2 h-10 w-full border border-app-border bg-app-surface-sunken px-3 text-sm text-app-text outline-none focus:border-app-accent" />
                    </label>
                    <p className="text-xs leading-5 text-app-text-secondary">Sends “[TD] {title.trim() || 'title'}” to this chat. Files uploaded after it appear under this title.</p>
                </div>
                <footer className="flex justify-end gap-3 border-t border-app-border-subtle px-5 py-4">
                    <button type="button" onClick={onClose} className="quiet-control px-4 py-2.5 text-sm font-medium text-app-text-secondary hover:text-app-text">{i18n.t('common.cancel')}</button>
                    <button type="submit" disabled={!title.trim() || saving} className="quiet-control bg-app-accent px-4 py-2.5 text-sm font-medium text-app-accent-contrast hover:bg-app-accent-hover disabled:opacity-50">{saving ? 'Adding…' : 'Add'}</button>
                </footer>
            </form>
        </div>
    );
}
