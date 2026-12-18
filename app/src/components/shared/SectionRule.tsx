import { ArrowDown, ArrowUp } from 'lucide-react';

/** A full-width rule with the section title in the middle; the arrow points at the section's files. */
export function SectionRule({ title, filesAbove = false }: { title: string; filesAbove?: boolean }) {
    const Arrow = filesAbove ? ArrowUp : ArrowDown;
    return (
        <div role="separator" aria-label={title} className="flex h-full items-center gap-3 px-1">
            <span className="h-px flex-1 bg-app-border" />
            <span className="flex max-w-[70%] items-center gap-1.5 text-metadata font-medium text-app-text-secondary">
                <Arrow aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{title}</span>
            </span>
            <span className="h-px flex-1 bg-app-border" />
        </div>
    );
}
