import { useState, useEffect } from "react";
import { api, type User } from "../shared/api";
export function useSession() {
  const [user, setUser] = useState<User | null>(null);
  const [boot, setBoot] = useState(true);
  const [error, setError] = useState("");
  function reset(expired = false) {
    sessionStorage.removeItem("nexus-token");
    sessionStorage.removeItem("nexus-onboarding-dismissed");
    window.history.replaceState(null, "", expired ? "/#login" : "/");
    setError(expired ? "Сессия истекла. Войдите снова" : "");
    setUser(null);
  }
  async function refresh() {
    const token = sessionStorage.getItem("nexus-token");
    const account = await api<User>("/users/me");
    if (token && sessionStorage.getItem("nexus-token") === token)
      setUser(account);
    return account;
  }
  useEffect(() => {
    const expired = () => reset(true);
    window.addEventListener("nexus-session-expired", expired);
    if (sessionStorage.getItem("nexus-token"))
      refresh()
        .catch((e) => {
          if (sessionStorage.getItem("nexus-token")) {
            history.replaceState(null, "", "/#login");
            setError(e.message);
          }
        })
        .finally(() => setBoot(false));
    else setBoot(false);
    return () => window.removeEventListener("nexus-session-expired", expired);
  }, []);
  async function logout() {
    await api("/auth/logout", "POST");
    reset();
  }
  return { boot, user, setUser, error, refresh, logout };
}
