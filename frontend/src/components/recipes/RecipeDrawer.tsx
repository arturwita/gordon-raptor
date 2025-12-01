import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerFooter,
  DrawerDescription,
} from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { type FC, useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { X } from "lucide-react";
import type { RecipeDto } from "../../types/recipe";
import { CookingMessageSender } from "../../types/ai";
import { appConfig } from "../../lib/config";
import { Input } from "../ui/input";
import type {
  CookingInstructionInput,
  CookingInstructionResponse,
} from "../../types/ai";
import type { ToEnum } from "../../types/common";

type CookingMessage = {
  from: ToEnum<typeof CookingMessageSender>;
  text: string;
};

interface RecipeDrawerProps {
  recipe: RecipeDto;
  onClose: () => void;
}

export const RecipeDrawer: FC<RecipeDrawerProps> = ({ recipe, onClose }) => {
  const { token } = useAuth();
  const [loading, setLoading] = useState(false);
  const [socket, setSocket] = useState<WebSocket | null>(null);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<CookingMessage[]>([]);

  const buildPrompt = () => {
    const ingredients = Object.entries(recipe.ingredients)
      .flatMap((ingredient) => ingredient.join("="))
      .toString();

    return [
      `I want to cook ${recipe.name}`,
      `I have the following ingredients: ${ingredients}`,
      "How should I start?",
    ].join(".");
  };

  const prepareMessage = (message: string): CookingInstructionInput => {
    return {
      text: message,
    };
  };

  useEffect(() => {
    const chat = document.getElementById("chat-scroll");
    if (chat) {
      chat.scrollTop = chat.scrollHeight;
    }
  }, [messages]);

  const startCooking = async () => {
    try {
      setLoading(true);

      if (!token) {
        throw Error("No token in local storage");
      }

      const ws = new WebSocket(`${appConfig.baseWsApiUrl}/cook`, [
        "jwt",
        token,
      ]);

      ws.onopen = () => {
        setSocket(ws);

        ws.send(JSON.stringify(prepareMessage(buildPrompt())));
      };

      ws.onmessage = (event) => {
        const response: CookingInstructionResponse = JSON.parse(event.data);
        setMessages((prev) => [
          ...prev,
          { from: CookingMessageSender.Backend, text: response.text },
        ]);
      };

      ws.onerror = (err) => console.error("WebSocket error:", err);
      ws.onclose = () => console.log("WebSocket closed");
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = () => {
    if (!socket) return;
    if (!message.trim()) return;

    socket.send(JSON.stringify(prepareMessage(message)));

    setMessages((prev) => [
      ...prev,
      { from: CookingMessageSender.Client, text: message },
    ]);
    setMessage("");
  };

  return (
    <Drawer open={true} direction="right" onOpenChange={onClose}>
      <DrawerContent className="w-[420px] ml-auto border-l dark:border-gray-700 h-full flex flex-col">
        <Button
          variant="ghost"
          size="icon"
          className="absolute top-4 right-4"
          onClick={onClose}
        >
          <X className="w-5 h-5" />
        </Button>

        <DrawerHeader>
          <DrawerTitle>{recipe.name}</DrawerTitle>
          <DrawerDescription>{recipe.description}</DrawerDescription>
        </DrawerHeader>

        <div className="px-6 pb-4 space-y-4 flex-1 overflow-hidden flex flex-col">
          <h3 className="font-medium text-lg">Ingredients</h3>

          <ul className="space-y-1">
            {Object.entries(recipe.ingredients).map(([ingredient, qty]) => (
              <li
                key={ingredient}
                className="flex justify-between border-b dark:border-gray-700 pb-1"
              >
                <span>{ingredient}</span>
                <span className="text-gray-600 dark:text-gray-300">{qty}</span>
              </li>
            ))}
          </ul>

          {socket && (
            <div className="flex flex-col flex-1 overflow-hidden pt-4">
              <h3 className="font-semibold text-lg mb-2">Cooking Assistant</h3>

              <div
                id="chat-scroll"
                className="flex-1 overflow-y-auto border p-3 rounded-md space-y-2 text-sm"
              >
                {messages.map((message, index) => (
                  <div
                    key={index}
                    className={`p-2 rounded-md max-w-[80%] w-fit break-words ${
                      message.from === CookingMessageSender.Client
                        ? "bg-blue-500 text-white ml-auto"
                        : "bg-gray-200 dark:bg-gray-700 dark:text-gray-100"
                    }`}
                  >
                    {message.text}
                  </div>
                ))}
              </div>

              <div className="flex gap-2 mt-3">
                <Input
                  placeholder="Say something…"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
                <Button onClick={sendMessage}>Send</Button>
              </div>
            </div>
          )}
        </div>

        <DrawerFooter>
          {!socket && (
            <Button onClick={startCooking} disabled={loading}>
              {loading ? "Starting..." : "Start Cooking"}
            </Button>
          )}
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
};
