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
import { appConfig } from "../../lib/config";
import { Input } from "../ui/input";
import type { TextToSpeechResponse } from "../../types/ai";

type TextInput = {
  from: string;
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
  const [messages, setMessages] = useState<TextInput[]>([]);

  useEffect(() => {
    const el = document.getElementById("chat-scroll");
    if (el) el.scrollTop = el.scrollHeight;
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
        console.log("WebSocket connected to /cook");
        setSocket(ws);

        // Example: Send a "start cooking" message
        ws.send(
          JSON.stringify({
            type: "start",
            message: "Let's start cooking!",
          })
        );
      };

      ws.onmessage = (event) => {
        const tts: TextToSpeechResponse = JSON.parse(event.data);
        setMessages((prev) => [...prev, { from: "bot", text: tts.text }]);
      };

      ws.onerror = (err) => console.error("WebSocket error:", err);
      ws.onclose = (x) => console.log("WebSocket closed", x);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = () => {
    if (!socket) return;
    if (!message.trim()) return;

    socket.send(
      JSON.stringify({
        type: "user_message",
        text: message,
      })
    );

    setMessages((prev) => [...prev, { from: "me", text: message }]);
    setMessage("");
  };

  return (
    <Drawer open={true} direction="right" onOpenChange={onClose}>
      <DrawerContent className="w-[420px] ml-auto border-l dark:border-gray-700">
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

        <div className="px-6 py-4 space-y-4">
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
            <div className="flex flex-col pt-4 h-full">
              <h3 className="font-semibold text-lg mb-2">Cook Assistant</h3>

              <div
                id="chat-scroll"
                className="flex-1 overflow-y-auto border p-3 rounded-md space-y-2 text-sm"
              >
                {messages.map((message, index) => (
                  <div
                    key={index}
                    className={`p-2 rounded-md ${
                      message.from === "me"
                        ? "bg-blue-500 text-white ml-auto w-fit"
                        : "bg-gray-200 dark:bg-gray-700 dark:text-gray-100 w-fit"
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
