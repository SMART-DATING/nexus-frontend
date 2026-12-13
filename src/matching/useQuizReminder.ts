import { useEffect, useState } from "react";
import type { User } from "../shared/api";

const week = 7 * 86400000;
export function useQuizReminder(user: User) {
  const next = user.profile.quizProgress?.next;
  const key = "nexus-quiz:" + user.id + ":" + next?.id;
  const [shown, setShown] = useState("");
  const [snooze, setSnooze] = useState({ key: "", until: 0 });
  useEffect(() => {
    setShown("");
    if (!next) return;
    let dismissed = 0;
    try {
      dismissed = Number(localStorage.getItem(key)) || 0;
    } catch {}
    const due = Math.max(
      Date.parse(next.availableAt),
      dismissed + week,
      snooze.key === key ? snooze.until : 0,
    );
    const timer = setTimeout(
      () => setShown(key),
      Math.max(30000, due - Date.now()),
    );
    return () => clearTimeout(timer);
  }, [key, next?.availableAt, snooze]);
  function dismiss() {
    setShown("");
    const at = Date.now();
    setSnooze({ key, until: at + week });
    try {
      localStorage.setItem(key, String(at));
    } catch {}
  }
  return { pending: !!next && shown === key, title: next?.title, dismiss };
}
