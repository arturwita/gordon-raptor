export const CookingMessageSender = {
  Client: "client",
  Backend: "backend",
} as const;

export type CookingInstructionInput = {
  text: string;
};

export type CookingInstructionResponse = {
  text: string;
  type: string; // text or audio
};
