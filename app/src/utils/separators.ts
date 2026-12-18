import type { Separator, TelegramFile } from '../types';

export interface FileSection {
    /** null: files from before the first marker (no rule). */
    title: string | null;
    files: TelegramFile[];
}

/**
 * Splits a folder's files into sections in message order. A `[TD] title` text message (no file)
 * opens a section holding every later message. Returns null when the
 * folder has no markers. Show each rule where its message sits in time: before its files when
 * ascending, after them (pointing up) when descending.
 */
export function buildSections(files: TelegramFile[], separators: Separator[], descending: boolean): FileSection[] | null {
    const marks = [...separators].sort((a, b) => a.id - b.id);
    if (!marks.length) return null;
    const groups: FileSection[] = [{ title: null, files: [] }];
    let next = 0;
    for (const file of [...files].sort((a, b) => a.id - b.id)) {
        while (next < marks.length && marks[next].id <= file.id) groups.push({ title: marks[next++].title, files: [] });
        groups[groups.length - 1].files.push(file);
    }
    while (next < marks.length) groups.push({ title: marks[next++].title, files: [] });
    if (descending) {
        groups.reverse();
        groups.forEach(group => group.files.reverse());
    }
    return groups.filter(group => group.title !== null || group.files.length);
}
