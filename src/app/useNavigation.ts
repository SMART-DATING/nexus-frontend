import { useState, useEffect } from "react";
import { api, type Match } from "../shared/api";
import { type Tab, readRoute, readProfileSection, profileUrl } from "./routes";
export function useNavigation(
  clearError: () => void,
  report: (error: unknown) => void,
) {
  const [tab, setTab] = useState<Tab>(() => readRoute().tab);
  const [routeMatchId, setRouteMatchId] = useState(() => readRoute().matchId);
  const [selected, setSelected] = useState<Match | null>(null);
  const [profileSection, setProfileSection] = useState(readProfileSection);
  function navigate(next: Tab, match: Match | null = null) {
    const url = match
      ? `/match/${match.id}`
      : next === "discover"
        ? "/"
        : `/#${next}`;
    if (window.location.pathname + window.location.hash !== url)
      window.history.pushState(null, "", url);
    setTab(next);
    if (next === "profile") setProfileSection(0);
    setRouteMatchId(match?.id ?? null);
    setSelected(match);

    clearError();
    requestAnimationFrame(() =>
      window.scrollTo({ top: 0, behavior: "instant" }),
    );
  }

  function changeSection(i: number) {
    setProfileSection(i);
    history.replaceState(null, "", profileUrl(i));
  }
  function openSetup(i: number) {
    navigate("profile");
    changeSection(i);
  }
  useEffect(() => {
    const sync = () => {
      const route = readRoute();
      setTab(route.tab);
      setProfileSection(readProfileSection());
      setRouteMatchId(route.matchId);
      setSelected(null);

      clearError();
    };
    window.addEventListener("popstate", sync);
    window.addEventListener("hashchange", sync);
    return () => {
      window.removeEventListener("popstate", sync);
      window.removeEventListener("hashchange", sync);
    };
  }, []);
  useEffect(() => {
    let alive = true;
    const matchId = routeMatchId;
    if (matchId)
      api<Match>(`/matches/${matchId}`)
        .then((m) => {
          if (alive && readRoute().matchId === matchId) {
            setSelected(m);
          }
        })
        .catch((e) => {
          if (alive) report(e);
        });
    return () => {
      alive = false;
    };
  }, [routeMatchId]);

  return {
    tab,
    selected,
    setSelected,
    navigate,
    profileSection,
    openSetup,
    changeSection,
  };
}
