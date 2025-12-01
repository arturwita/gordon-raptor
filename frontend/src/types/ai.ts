export type TextToSpeechResponse = {
  text: string;
  type: string;
};

export const CookingMessageSender = {
  Client: "client",
  Backend: "backend",
} as const;
