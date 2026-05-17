"use client";

import { useChat } from "@ai-sdk/react";
import { useRef, useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import { Send, Bot, User, Loader2 } from "lucide-react";

export default function ChatPage() {
  const [input, setInput] = useState("");
  const { messages, sendMessage, status, error } = useChat();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Auto-resize textarea
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.style.height = "auto";
      inputRef.current.style.height = `${inputRef.current.scrollHeight}px`;
    }
  }, [input]);

  const isStreaming = status === "streaming";
  const isSubmitting = status === "submitted";

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isStreaming || isSubmitting) return;
    sendMessage({ text: input });
    setInput("");
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      onSubmit(e);
    }
  };

  // Extract text from message parts for rendering
  const getMessageText = (message: {
    parts?: Array<{ type: string; text?: string }>;
    content?: string;
  }) => {
    if (message.parts) {
      return message.parts
        .filter(
          (part): part is { type: "text"; text: string } =>
            part.type === "text" && !!part.text,
        )
        .map((part) => part.text)
        .join("");
    }
    return message.content || "";
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-3xl flex-col p-4">
      {/* Header */}
      <header className="border-b pb-4">
        <h1 className="text-2xl font-bold">Chat with your PDFs</h1>
        <p className="text-sm text-zinc-500">
          Ask questions about the documents you have uploaded
        </p>
      </header>

      {/* Messages area */}
      <div className="flex-1 space-y-4 overflow-y-auto py-4">
        {messages.length === 0 && (
          <div className="flex h-full flex-col items-center justify-center py-20 text-center text-zinc-400">
            <Bot className="mb-4 h-12 w-12" />
            <p className="text-lg font-medium">Ask me anything</p>
            <p className="mt-1 text-sm">
              Upload a PDF first, then ask questions about its content.
            </p>
          </div>
        )}

        {messages.map((message) => {
          const text = getMessageText(message);
          if (!text && message.role !== "user") return null;

          return (
            <div
              key={message.id}
              className={`flex gap-3 ${
                message.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              {/* Avatar */}
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                  message.role === "user"
                    ? "order-last bg-zinc-800 text-white dark:bg-zinc-700"
                    : "bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200"
                }`}
              >
                {message.role === "user" ? (
                  <User className="h-4 w-4" />
                ) : (
                  <Bot className="h-4 w-4" />
                )}
              </div>

              {/* Message bubble */}
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-2.5 ${
                  message.role === "user"
                    ? "bg-zinc-800 text-white dark:bg-zinc-700"
                    : "bg-zinc-100 text-zinc-900 dark:bg-zinc-800 dark:text-zinc-200"
                }`}
              >
                {message.role === "assistant" ? (
                  <div className="prose prose-sm max-w-none dark:prose-invert">
                    <ReactMarkdown>{text}</ReactMarkdown>
                  </div>
                ) : (
                  <p className="whitespace-pre-wrap text-sm">{text}</p>
                )}
              </div>
            </div>
          );
        })}

        {/* Streaming/loading indicator */}
        {(isStreaming || isSubmitting) && (
          <div className="flex items-center gap-2 pl-11 text-sm text-zinc-400">
            <Loader2 className="h-3 w-3 animate-spin" />
            {isSubmitting ? "Thinking..." : "Generating response..."}
          </div>
        )}

        {/* Error message */}
        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            Error: {error.message || "Something went wrong"}
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input area */}
      <form onSubmit={onSubmit} className="border-t pt-4">
        <div className="flex items-end gap-2">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask a question about your documents..."
            rows={1}
            disabled={isStreaming || isSubmitting}
            className="max-h-40 min-h-[44px] w-full resize-none rounded-xl border bg-transparent px-4 py-3 text-sm outline-none transition-colors focus:border-zinc-400 disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={!input.trim() || isStreaming || isSubmitting}
            className="flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-xl bg-zinc-800 text-white transition-opacity hover:opacity-90 disabled:opacity-30"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
      </form>
    </div>
  );
}
