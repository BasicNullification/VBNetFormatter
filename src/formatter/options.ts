export interface FormatterOptions {
    readonly tabSize: number;
    readonly insertSpaces: boolean;
}

export const defaultOptions: FormatterOptions = {
    tabSize: 4,
    insertSpaces: true
};
