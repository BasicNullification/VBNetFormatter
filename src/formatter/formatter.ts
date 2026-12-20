import { defaultOptions, type FormatterOptions } from './options';

// Initial scaffold is intentionally a no-op. No source is changed until a
// formatting rule has explicit safety and regression coverage.
export function formatDocument(
    source: string,
    options: FormatterOptions = defaultOptions
): string {
    void options;
    return source;
}
