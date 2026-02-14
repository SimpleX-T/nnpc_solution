"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import useSWR from "swr";
import { motion, AnimatePresence } from "motion/react";
import { useAuth } from "@/hooks/use-auth";
import { useSearchParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { Send, MessageSquare, Loader2, AtSign } from "lucide-react";
import type { Message } from "@/types";

const fetcher = (url: string) => fetch(url).then((res) => res.json());

interface MentionUser {
  id: string;
  displayName: string;
  fullName: string;
  department: string;
}

function MessageBubble({
  message,
  isOwn,
  isHighlighted,
}: {
  message: Message;
  isOwn: boolean;
  isHighlighted: boolean;
}) {
  const getInitials = (name: string) =>
    name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);

  return (
    <motion.div
      id={`msg-${message.id}`}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex gap-3 ${isOwn ? "flex-row-reverse" : ""} ${
        isHighlighted
          ? "rounded-xl bg-brand-light/50 p-2 ring-2 ring-brand-fg/30"
          : ""
      }`}
    >
      <Avatar className="h-8 w-8 shrink-0">
        <AvatarFallback
          className={`text-xs font-medium ${
            isOwn
              ? "bg-linear-to-br from-brand to-brand-dark text-white"
              : "bg-surface-raised text-body"
          }`}
        >
          {getInitials(message.sender.fullName)}
        </AvatarFallback>
      </Avatar>
      <div className={`max-w-[70%] ${isOwn ? "text-right" : ""}`}>
        <div className="mb-1 flex items-center gap-2">
          <span className={`text-xs font-medium ${isOwn ? "order-2" : ""}`}>
            {isOwn ? "You" : message.sender.fullName}
          </span>
          <span className="text-xs text-hint">
            {new Date(message.createdAt).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </span>
        </div>
        <div
          className={`inline-block rounded-2xl px-4 py-2 ${
            isOwn
              ? "bg-linear-to-r from-brand to-brand-dark text-white"
              : "bg-surface-raised text-heading dark:bg-surface-raised"
          }`}
        >
          <p className="text-sm whitespace-pre-wrap">
            {message.content.split(/(@\w+(?:\s\w+)*)/g).map((part, i) => {
              if (part.startsWith("@")) {
                const name = part.substring(1);
                return (
                  <a
                    key={i}
                    href={`/users/find?name=${encodeURIComponent(name)}`}
                    className={`font-semibold underline decoration-2 underline-offset-2 opacity-90 hover:opacity-100 ${
                      isOwn
                        ? "text-white/80 decoration-white/40"
                        : "text-brand-fg decoration-brand-muted"
                    }`}
                  >
                    {part}
                  </a>
                );
              }
              return <span key={i}>{part}</span>;
            })}
          </p>
        </div>
      </div>
    </motion.div>
  );
}

export default function ChatPage() {
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const highlightId = searchParams.get("highlight");
  const [message, setMessage] = useState("");
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Mention state
  const [showMentions, setShowMentions] = useState(false);
  const [mentionQuery, setMentionQuery] = useState("");
  const [mentionUsers, setMentionUsers] = useState<MentionUser[]>([]);
  const [mentionIndex, setMentionIndex] = useState(0);
  const [mentionStart, setMentionStart] = useState(-1);
  const [isFetchingMentions, setIsFetchingMentions] = useState(false);

  const { data, error, isLoading, mutate } = useSWR<{
    messages: Message[];
    timestamp: string;
  }>("/api/messages", fetcher, { refreshInterval: 3000 });

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [data?.messages]);

  // Scroll to highlighted message
  useEffect(() => {
    if (highlightId && data?.messages) {
      const el = document.getElementById(`msg-${highlightId}`);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }
  }, [highlightId, data?.messages]);

  // Fetch mention suggestions
  const fetchMentions = useCallback(async (query: string) => {
    if (query.length < 1) {
      setMentionUsers([]);
      return;
    }

    setIsFetchingMentions(true);
    try {
      const res = await fetch(
        `/api/users/search?q=${encodeURIComponent(query)}`,
      );
      const data = await res.json();
      setMentionUsers(data.users || []);
      setMentionIndex(0);
    } catch {
      setMentionUsers([]);
    } finally {
      setIsFetchingMentions(false);
    }
  }, []);

  // Debounced mention fetch
  useEffect(() => {
    if (!showMentions || !mentionQuery) {
      setMentionUsers([]);
      return;
    }

    const timer = setTimeout(() => fetchMentions(mentionQuery), 200);
    return () => clearTimeout(timer);
  }, [mentionQuery, showMentions, fetchMentions]);

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    const cursorPos = e.target.selectionStart;
    setMessage(value);

    // Check for @ trigger
    const textBeforeCursor = value.slice(0, cursorPos);
    const atIndex = textBeforeCursor.lastIndexOf("@");

    if (atIndex >= 0) {
      const charBeforeAt = atIndex > 0 ? textBeforeCursor[atIndex - 1] : " ";
      const queryAfterAt = textBeforeCursor.slice(atIndex + 1);

      // Only trigger if @ is at start or preceded by space, and no space-newline break in query
      if (
        (charBeforeAt === " " || charBeforeAt === "\n" || atIndex === 0) &&
        !/\n/.test(queryAfterAt)
      ) {
        setMentionStart(atIndex);
        setMentionQuery(queryAfterAt);
        setShowMentions(true);
        return;
      }
    }

    setShowMentions(false);
    setMentionQuery("");
  };

  const insertMention = (displayName: string) => {
    if (mentionStart < 0) return;

    const before = message.slice(0, mentionStart);
    const cursorPos = inputRef.current?.selectionStart || message.length;
    const after = message.slice(cursorPos);
    const newMessage = `${before}@${displayName} ${after}`;

    setMessage(newMessage);
    setShowMentions(false);
    setMentionQuery("");
    setMentionStart(-1);

    // Focus and set cursor position
    setTimeout(() => {
      if (inputRef.current) {
        const newCursorPos = before.length + displayName.length + 2; // @name + space
        inputRef.current.focus();
        inputRef.current.setSelectionRange(newCursorPos, newCursorPos);
      }
    }, 0);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (showMentions && mentionUsers.length > 0) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setMentionIndex((prev) =>
          prev < mentionUsers.length - 1 ? prev + 1 : 0,
        );
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setMentionIndex((prev) =>
          prev > 0 ? prev - 1 : mentionUsers.length - 1,
        );
      } else if (e.key === "Enter" || e.key === "Tab") {
        e.preventDefault();
        insertMention(mentionUsers[mentionIndex].displayName);
      } else if (e.key === "Escape") {
        e.preventDefault();
        setShowMentions(false);
      }
    } else if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSend = async () => {
    if (!message.trim() || isSending) return;

    setIsSending(true);
    const content = message;
    setMessage("");

    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });

      if (!res.ok) throw new Error("Failed to send");

      mutate();
    } catch {
      toast.error("Failed to send message");
      setMessage(content);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="flex h-[calc(100vh-8rem)] flex-col">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-4"
      >
        <h1 className="text-3xl font-bold tracking-tight text-heading">
          Team Chat
        </h1>
        <p className="text-lg text-subtle">General discussion room</p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="flex-1"
      >
        <Card className="flex h-full flex-col border-0 bg-surface shadow-sm">
          <CardHeader className="border-b border-surface-border">
            <CardTitle className="flex items-center gap-2 text-lg">
              <MessageSquare className="h-5 w-5 text-brand-fg" />
              General
              <span className="ml-2 inline-flex h-2 w-2 animate-pulse rounded-full bg-success" />
            </CardTitle>
          </CardHeader>

          <CardContent className="flex-1 overflow-y-auto p-4">
            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="flex gap-3">
                    <Skeleton className="h-8 w-8 rounded-full" />
                    <div className="space-y-2">
                      <Skeleton className="h-4 w-24" />
                      <Skeleton className="h-16 w-64 rounded-2xl" />
                    </div>
                  </div>
                ))}
              </div>
            ) : error ? (
              <p className="text-center text-danger">Failed to load messages</p>
            ) : data?.messages?.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <MessageSquare className="h-16 w-16 text-surface-border" />
                <p className="mt-4 text-lg font-medium text-subtle">
                  No messages yet
                </p>
                <p className="text-sm text-hint">Be the first to say hello!</p>
              </div>
            ) : (
              <div className="space-y-4">
                {data?.messages?.map((msg) => (
                  <MessageBubble
                    key={msg.id}
                    message={msg}
                    isOwn={msg.sender.id === user?.id}
                    isHighlighted={msg.id === highlightId}
                  />
                ))}
                <div ref={messagesEndRef} />
              </div>
            )}
          </CardContent>

          <div className="relative border-t border-surface-border p-4">
            {/* Mention Picker */}
            <AnimatePresence>
              {showMentions &&
                (mentionUsers.length > 0 || isFetchingMentions) && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute bottom-full left-4 right-4 mb-2 overflow-hidden rounded-xl border border-surface-border bg-surface shadow-lg"
                  >
                    <div className="flex items-center gap-2 border-b border-surface-border px-3 py-2">
                      <AtSign className="h-4 w-4 text-brand-fg" />
                      <span className="text-xs font-medium text-subtle">
                        Mention someone
                      </span>
                    </div>
                    {isFetchingMentions ? (
                      <div className="flex items-center gap-2 px-3 py-3">
                        <Loader2 className="h-4 w-4 animate-spin text-hint" />
                        <span className="text-sm text-subtle">
                          Searching...
                        </span>
                      </div>
                    ) : (
                      <div className="max-h-48 overflow-y-auto py-1">
                        {mentionUsers.map((u, i) => (
                          <button
                            key={u.id}
                            onClick={() => insertMention(u.displayName)}
                            onMouseEnter={() => setMentionIndex(i)}
                            className={`flex w-full items-center gap-3 px-3 py-2 text-left transition-colors ${
                              i === mentionIndex
                                ? "bg-brand-light"
                                : "hover:bg-surface-raised"
                            }`}
                          >
                            <Avatar className="h-7 w-7">
                              <AvatarFallback className="bg-brand-muted text-brand-fg text-xs">
                                {u.fullName
                                  .split(" ")
                                  .map((n) => n[0])
                                  .join("")
                                  .toUpperCase()
                                  .slice(0, 2)}
                              </AvatarFallback>
                            </Avatar>
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-medium text-heading">
                                @{u.displayName}
                              </p>
                              <p className="truncate text-xs text-subtle">
                                {u.fullName} · {u.department}
                              </p>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </motion.div>
                )}
            </AnimatePresence>

            <div className="flex gap-3">
              <div className="relative flex-1">
                <textarea
                  ref={inputRef}
                  value={message}
                  onChange={handleInputChange}
                  onKeyDown={handleKeyDown}
                  placeholder="Type a message... Use @ to mention someone"
                  className="flex w-full resize-none rounded-xl border border-surface-border bg-transparent px-4 py-3 text-sm ring-offset-background placeholder:text-hint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  rows={1}
                  disabled={isSending}
                  onInput={(e) => {
                    const target = e.target as HTMLTextAreaElement;
                    target.style.height = "auto";
                    target.style.height = `${Math.min(target.scrollHeight, 120)}px`;
                  }}
                />
              </div>
              <Button
                type="button"
                onClick={handleSend}
                disabled={!message.trim() || isSending}
                className="gap-2 self-end bg-linear-to-r from-brand to-brand-dark px-6 shadow-lg hover:from-brand-dark hover:to-brand-dark"
              >
                {isSending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                Send
              </Button>
            </div>
          </div>
        </Card>
      </motion.div>
    </div>
  );
}
