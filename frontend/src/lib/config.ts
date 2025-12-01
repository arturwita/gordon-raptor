export const appConfig = {
  baseHttpApiUrl: import.meta.env.VITE_HTTP_API_BASE_URL,
  baseWsApiUrl: import.meta.env.VITE_WS_API_BASE_URL,
} as const;
