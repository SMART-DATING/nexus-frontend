import { useEffect, useState } from "react";
import { api, ApiError, type Profile, type Match } from "../shared/api";
import type { Feedback } from "../app/useFeedback";
function nextPage() {
  return api<{ items: Profile[] }>("/recommendations/next", "POST");
}
export function useRecommendations(
  ready: boolean,
  { report, setError, setToast }: Feedback,
) {
  const [people, setPeople] = useState<Profile[]>([]);
  const [celebration, setCelebration] = useState<Match | null>(null);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(ready);
  useEffect(() => {
    if (!ready) return;
    let active = true;
    setLoading(true);
    nextPage()
      .then((page) => {
        if (active) setPeople(page.items);
      })
      .catch((e) => {
        if (active) report(e);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [ready]);
  async function reload() {
    const next = await nextPage();
    setPeople(next.items);
    return next.items.length;
  }
  async function react(p: Profile, like: boolean) {
    let reacted = false;
    setBusy(true);
    setError("");
    try {
      const motion = new Promise((resolve) => setTimeout(resolve, 360));
      const r = await api<{ matched: boolean; matchId?: number }>(
        `/users/${p.userId}/${like ? "like" : "skip"}`,
        "POST",
      );
      reacted = true;
      await motion;
      if (people.length > 1)
        setPeople((old) => old.filter((x) => x.userId !== p.userId));
      if (r.matched && r.matchId) {
        setCelebration({
          id: r.matchId,
          user: p,
          createdAt: new Date().toISOString(),
        });
      }
      setToast(
        r.matched
          ? "Это взаимно! Новый чат уже в совпадениях."
          : like
            ? "Симпатия отправлена"
            : "",
      );
      if (people.length === 1) await reload();
      return true;
    } catch (e) {
      if (
        reacted ||
        (e instanceof ApiError && (e.status === 409 || e.status === 404))
      )
        setPeople((old) => old.filter((x) => x.userId !== p.userId));
      report(e);
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function restartRecommendations() {
    setBusy(true);
    setError("");
    try {
      const count = await reload();
      setToast(
        count ? "Подборка обновлена" : "Пока нет анкет по вашим предпочтениям",
      );
    } catch (e) {
      report(e);
    } finally {
      setBusy(false);
    }
  }
  return {
    people,
    loading,
    busy,
    react,
    celebration,
    setCelebration,
    reload,
    restartRecommendations,
  };
}
