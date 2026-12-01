export interface FormError {
    title: string;
    message: string;
}

export type FormResult<T> =
    | { ok: true; input: T }
    | { ok: false; error: FormError };
