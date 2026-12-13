import { useRef, useState, useEffect, type FormEvent } from "react";
import { api, type Message, type Match } from "../shared/api";
import type { Inbox } from "../app/useInbox";
import type { Feedback } from "../app/useFeedback";
export function useMessages(
  selected: Match,
  { chatActionPending, chatRevision, setMatches }: Inbox,
  { report, setError }: Feedback,
) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const messagesViewport = useRef<HTMLDivElement>(null);
  const followMessages = useRef(true);
  useEffect(() => {
    let alive = true;
    setMessages([]);
    followMessages.current = true;
    let after = 0;
    let inFlight = false;
    async function poll() {
      if (
        inFlight ||
        chatActionPending.current ||
        document.visibilityState !== "visible"
      )
        return;
      inFlight = true;
      const revision = chatRevision.current;
      try {
        const r = await api<{ items: Message[] }>(
          `/matches/${selected.id}/messages?after=${after}`,
        );
        if (
          !alive ||
          revision !== chatRevision.current ||
          chatActionPending.current
        )
          return;
        if (r.items.length) {
          after = r.items[r.items.length - 1].id;
          setMessages((old) =>
            [
              ...old,
              ...r.items.filter((m) => !old.some((x) => x.id === m.id)),
            ].sort((a, b) => a.id - b.id),
          );
        }
        if (
          (after > 0 || selected.markedUnread) &&
          selected.unreadCount !== undefined &&
          document.visibilityState === "visible"
        ) {
          const count = await api<{ unreadCount: number }>(
            `/matches/${selected.id}/read`,
            "PATCH",
            { throughId: after },
          );
          if (alive)
            setMatches((old) =>
              old.map((m) =>
                m.id === selected.id
                  ? {
                      ...m,
                      unreadCount: count.unreadCount,
                      markedUnread: false,
                    }
                  : m,
              ),
            );
        }
      } catch (e) {
        if (alive) report(e);
      } finally {
        inFlight = false;
      }
    }
    poll();
    const t = setInterval(poll, 2000);
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, [selected.id]);
  useEffect(() => {
    const pane = messagesViewport.current;
    if (pane && followMessages.current) pane.scrollTop = pane.scrollHeight;
  }, [messages]);
  async function send(e: FormEvent) {
    e.preventDefault();
    if (!selected || !text.trim()) return;
    setBusy(true);
    setError("");
    try {
      const m = await api<Message>(`/matches/${selected.id}/messages`, "POST", {
        text,
      });

      setMessages((old) =>
        old.some((x) => x.id === m.id) ? old : [...old, m],
      );
      setText("");
    } catch (e) {
      report(e);
    } finally {
      setBusy(false);
    }
  }

  return {
    messages,
    text,
    setText,
    busy,
    send,
    messagesViewport,
    followMessages,
  };
}
