import { useRef, useState, useEffect } from "react";
import { api, type Match, type Notice } from "../shared/api";
import { type ChatAction } from "../chats/ChatMenu";
import type { useNavigation } from "./useNavigation";
import type { Feedback } from "./useFeedback";

export function useInbox(
  { tab, selected, navigate, setSelected }: ReturnType<typeof useNavigation>,
  { report, setToast }: Feedback,
) {
  const [matches, setMatches] = useState<Match[]>([]);
  const [notices, setNotices] = useState<Notice[]>([]);
  const [loading, setLoading] = useState(true);
  const currentMatch = useRef<number | null>(null);
  const blockedMatchIds = useRef(new Set<number>());
  const chatRevision = useRef(0);
  const chatActionPending = useRef(false);
  currentMatch.current = selected?.id ?? null;
  useEffect(() => {
    let alive = true;
    let inFlight = false;
    const poll = async () => {
      if (inFlight || document.visibilityState !== "visible") return;
      inFlight = true;
      const revision = chatRevision.current;
      try {
        const r = await api<{ items: Notice[] }>("/notifications");
        if (alive) setNotices(r.items);
        const m = await api<{ items: Match[] }>("/matches");
        if (
          alive &&
          revision === chatRevision.current &&
          !chatActionPending.current
        ) {
          setMatches(m.items.filter((m) => !blockedMatchIds.current.has(m.id)));
          const active = currentMatch.current;
          if (active !== null && !m.items.some((m) => m.id === active)) {
            navigate("matches");
            setToast("Этот чат больше недоступен.");
          }
        }
      } catch (e) {
        if (alive) report(e);
      } finally {
        inFlight = false;
        if (alive) setLoading(false);
      }
    };
    poll();
    const t = setInterval(poll, 7000);
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, [tab]);
  async function manageChat(match: Match, action: ChatAction) {
    chatActionPending.current = true;
    chatRevision.current++;
    try {
      const updated = await api<Match>(
        `/matches/${match.id}/settings`,
        "PATCH",
        { action },
      );
      if (
        selected?.id === match.id &&
        ["clear", "delete", "unread"].includes(action)
      )
        navigate("matches");

      const rows = await api<{ items: Match[] }>("/matches");
      setMatches(rows.items);
      if (
        selected?.id === match.id &&
        !["clear", "delete", "unread"].includes(action)
      )
        setSelected(updated);
      setToast(
        action === "pin"
          ? "Чат закреплён."
          : action === "unpin"
            ? "Чат откреплён."
            : action === "clear"
              ? "Переписка очищена у тебя."
              : action === "delete"
                ? "Чат удалён из твоего списка."
                : action === "unread"
                  ? "Чат отмечен непрочитанным."
                  : "Чат отмечен прочитанным.",
      );
    } finally {
      chatActionPending.current = false;
      chatRevision.current++;
    }
  }

  function blocked(id: number) {
    blockedMatchIds.current.add(id);
    setMatches((old) => old.filter((m) => m.id !== id));
    setNotices((old) => old.filter((n) => n.matchId !== id));
    navigate("matches");
    setToast("Пользователь заблокирован.");
  }
  async function unblocked() {
    setToast("Блокировка снята.");
    try {
      const rows = await api<{ items: Match[] }>("/matches");
      blockedMatchIds.current.clear();
      setMatches(rows.items);
    } catch (e) {
      report(e);
    }
  }
  return {
    matches,
    notices,
    setNotices,
    setMatches,
    loading,
    manageChat,
    blocked,
    unblocked,
    chatActionPending,
    chatRevision,
  };
}
export type Inbox = ReturnType<typeof useInbox>;
