export type Tab = "discover" | "matches" | "profile" | "notifications";
export function readRoute(): { tab: Tab; matchId: number | null } {
  const id = window.location.pathname.match(/^\/match\/(\d+)$/)?.[1];
  if (id) return { tab: "matches", matchId: Number(id) };
  const section = window.location.hash.slice(1).split("/")[0];
  return {
    tab: ["matches", "profile", "notifications"].includes(section)
      ? (section as Tab)
      : "discover",
    matchId: null,
  };
}
export function readProfileSection() {
  const section = window.location.hash.split("/")[1];
  return section === "photos"
    ? 1
    : section === "tests" || section === "story"
      ? 2
      : 0;
}

export type Navigate = (
  tab: Tab,
  match?: import("../shared/api").Match | null,
) => void;
export const profileUrl = (i: number) =>
  i === 2 ? "/#profile/tests" : i === 1 ? "/#profile/photos" : "/#profile";
