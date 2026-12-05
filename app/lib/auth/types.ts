export type FormError =
  | "required"
  | "invalid"
  | "passwordShort"
  | "failed"
  | "forbidden"
  | "confirmEmail"
  | "config"
  | null;

export type FormState = {
  error: FormError;
  ok: boolean;
};

export const initialFormState: FormState = { error: null, ok: false };
