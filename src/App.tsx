import "./styles.css";
import { LoaderCircle } from "lucide-react";
import { AmbientBackdrop } from "./shared/AmbientBackdrop";
import { AuthPage } from "./auth/AuthPage";
import { Workspace } from "./app/Workspace";
import { useSession } from "./app/useSession";

export function App() {
  const { user, setUser, boot, refresh, logout, error } = useSession();
  if (boot)
    return (
      <div className="boot">
        <AmbientBackdrop />
        <LoaderCircle className="spin" /> Загружаем Nexus…
      </div>
    );

  if (!user) return <AuthPage initialError={error} onLogin={setUser} />;
  return (
    <Workspace
      key={user.id}
      user={user}
      refresh={refresh}
      logout={logout}
      onProfile={(profile) =>
        setUser((old) => (old?.id === user.id ? { ...old, profile } : old))
      }
    />
  );
}
