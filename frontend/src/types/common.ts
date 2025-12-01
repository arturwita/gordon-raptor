export type ToEnum<T extends Record<string, unknown>> = T[keyof T];
