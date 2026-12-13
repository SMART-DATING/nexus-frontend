import { useState, useEffect, type FormEvent } from "react";
import { ArrowRight } from "lucide-react";
import { api, type User } from "../shared/api";
import { readRoute } from "../app/routes";
import { AmbientBackdrop } from "../shared/AmbientBackdrop";
import { PublicHome } from "../landing/PublicHome";
import { WaveGuide } from "../shared/WaveGuide";
import { Dialog } from "../shared/Dialog";
import { PrivacyNotice } from "../profile/PrivacyNotice";
export function AuthPage({
  onLogin,
  initialError,
}: {
  onLogin: (user: User) => void;
  initialError: string;
}) {
  const [error, setError] = useState(initialError);
  const [busy, setBusy] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [register, setRegister] = useState(
      () => window.location.hash === "#register",
    ),
    [email, setEmail] = useState(""),
    [password, setPassword] = useState(""),
    [accountLogin, setAccountLogin] = useState(""),
    [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [authOpen, setAuthOpen] = useState(() =>
    ["#login", "#register"].includes(window.location.hash),
  );
  function openAuth(signup: boolean) {
    setRegister(signup);
    setAuthOpen(true);
    setError("");
    setPassword("");
    setPasswordConfirmation("");
    window.history.pushState(null, "", signup ? "/#register" : "/#login");
  }
  function closeAuth() {
    setAuthOpen(false);
    setError("");
    setPassword("");
    setPasswordConfirmation("");
    window.history.pushState(null, "", "/");
  }
  function report(e: unknown) {
    setError(
      e instanceof Error ? e.message : "Не удалось подключиться к серверу",
    );
  }
  useEffect(() => {
    const sync = () => {
      setAuthOpen(["#login", "#register"].includes(window.location.hash));
      setRegister(window.location.hash === "#register");
    };
    window.addEventListener("popstate", sync);
    window.addEventListener("hashchange", sync);
    return () => {
      window.removeEventListener("popstate", sync);
      window.removeEventListener("hashchange", sync);
    };
  }, []);
  async function login(e: FormEvent) {
    e.preventDefault();
    if (register && password !== passwordConfirmation) {
      setError("Пароли должны совпадать");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const r = await api<{ accessToken: string; user: User }>(
        "/auth/" + (register ? "register" : "login"),
        "POST",
        register
          ? {
              email: email.trim(),
              login: accountLogin.trim(),
              password,
              passwordConfirmation,
            }
          : email.includes("@")
            ? { email: email.trim(), password }
            : { login: email.trim(), password },
      );
      sessionStorage.setItem("nexus-token", r.accessToken);

      if (!readRoute().matchId) history.replaceState(null, "", "/");
      if (register)
        sessionStorage.setItem("nexus-just-registered", String(r.user.id));
      onLogin(r.user);
    } catch (e) {
      report(e);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <AmbientBackdrop publicPage />
      <div
        aria-hidden={authOpen || privacyOpen ? true : undefined}
        inert={authOpen || privacyOpen}
      >
        <PublicHome onAuth={openAuth} onPrivacy={() => setPrivacyOpen(true)} />
      </div>
      {authOpen && (
        <Dialog
          title={register ? "Начнём знакомство" : "С возвращением"}
          onClose={closeAuth}
          className="auth-dialog"
        >
          <p className="auth-dialog-intro">
            {register
              ? "Создай аккаунт — дальше познакомимся с твоими интересами."
              : "Твоя следующая история начинается здесь."}
          </p>
          {register && (
            <WaveGuide compact>
              <p>
                Выбери темы, заполни анкету и добавь фото. Тесты можно пройти
                позже.
              </p>
            </WaveGuide>
          )}
          <form onSubmit={login}>
            {register && (
              <label>
                Логин
                <input
                  autoComplete="username"
                  aria-label="Логин"
                  required
                  minLength={3}
                  maxLength={32}
                  pattern="[\p{L}\p{N}_.\-]{3,32}"
                  value={accountLogin}
                  onChange={(e) => setAccountLogin(e.target.value)}
                  aria-describedby="login-hint"
                />
                <small id="login-hint">
                  3–32 символа: буквы, цифры, точка, дефис или подчёркивание.
                  Для входа в аккаунт.
                </small>
              </label>
            )}
            <label>
              {register ? "Email" : "Email или логин"}
              <input
                type={register ? "email" : "text"}
                autoComplete={register ? "email" : "username"}
                required
                maxLength={254}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
            <label>
              Пароль
              <input
                type="password"
                autoComplete={register ? "new-password" : "current-password"}
                required
                minLength={8}
                maxLength={72}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>
            {register && (
              <label>
                Повтори пароль
                <input
                  type="password"
                  autoComplete="new-password"
                  aria-label="Повтори пароль"
                  required
                  minLength={8}
                  maxLength={72}
                  value={passwordConfirmation}
                  onChange={(e) => setPasswordConfirmation(e.target.value)}
                  aria-invalid={
                    passwordConfirmation.length > 0 &&
                    password !== passwordConfirmation
                  }
                  aria-describedby={
                    passwordConfirmation ? "password-match" : undefined
                  }
                />
                {passwordConfirmation && (
                  <small
                    id="password-match"
                    className={
                      password === passwordConfirmation
                        ? "password-match"
                        : "password-mismatch"
                    }
                  >
                    {password === passwordConfirmation
                      ? "Пароли совпадают"
                      : "Пароли пока не совпадают"}
                  </small>
                )}
              </label>
            )}
            {register && (
              <p className="prototype-note">
                Локальный прототип · только для 18+. Используй тестовые данные.{" "}
                <button
                  type="button"
                  className="inline-link"
                  onClick={() => setPrivacyOpen(true)}
                >
                  О данных и приватности
                </button>
              </p>
            )}
            {error && (
              <div role="alert" className="error">
                {error}
              </div>
            )}
            <button disabled={busy} className="primary">
              {busy ? "Подождите…" : register ? "Создать аккаунт" : "Войти"}
              <ArrowRight size={18} />
            </button>
          </form>
          <button className="text-button" onClick={() => openAuth(!register)}>
            {register
              ? "Уже есть аккаунт? Войти"
              : "Первый раз здесь? Зарегистрироваться"}
          </button>
        </Dialog>
      )}
      {privacyOpen && (
        <Dialog
          title="О данных и приватности"
          className="privacy-info-dialog"
          onClose={() => setPrivacyOpen(false)}
        >
          <PrivacyNotice />
        </Dialog>
      )}
    </>
  );
}
