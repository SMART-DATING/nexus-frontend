import { useEffect, useState } from "react";
import type { User } from "../shared/api";

const tenMinutes = 10 * 60_000;
export function useQuizReminder(user: User) {
  const next = user.moderator ? null : user.profile.quizProgress?.next;
  const [registered] = useState(() =>
    sessionStorage.getItem("nexus-just-registered") === String(user.id)
      ? user.id
      : null,
  );
  const key = "nexus-quiz:" + user.id + ":" + next?.id;
  const [shown, setShown] = useState("");
  const [snooze, setSnooze] = useState({ key: "", until: 0 });
  useEffect(() => {
    setShown("");
    if (!next) return;
    if (registered === user.id)
      sessionStorage.removeItem("nexus-just-registered");
    let dismissed = 0;
    try {
      dismissed = Number(localStorage.getItem(key)) || 0;
    } catch {}
    const due = Math.max(
      Date.parse(next.availableAt),
      dismissed + tenMinutes,
      snooze.key === key ? snooze.until : 0,
    );
    const timer = setTimeout(
      () => setShown(key),
      Math.max(
        registered === user.id || dismissed ? 0 : 30000,
        due - Date.now(),
      ),
    );
    return () => clearTimeout(timer);
  }, [key, next?.availableAt, snooze, registered, user.id]);
  function dismiss() {
    setShown("");
    const at = Date.now();
    setSnooze({ key, until: at + tenMinutes });
    try {
      localStorage.setItem(key, String(at));
    } catch {}
  }
  return {
    pending: !!next && shown === key,
    id: next?.id,
    title: next?.title,
    dismiss,
  };
}
