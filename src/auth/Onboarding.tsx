import { useState, useRef, type ReactNode } from "react";
import { ArrowRight, ArrowLeft, Check, Sparkles } from "lucide-react";
import {
  api,
  value,
  type User,
  type Property,
  type Gender,
  type InterestedIn,
} from "../shared/api";
import { GenderField, InterestedInField } from "../profile/GenderFields";
import { InterestPicker } from "../matching/InterestPicker";
import { WaveGuide } from "../shared/WaveGuide";
import { AmbientBackdrop } from "../shared/AmbientBackdrop";
export function Onboarding({
  user,
  interests,
  onDone,
  onLater,
  invitation,
}: {
  invitation?: ReactNode;
  user: User;
  interests: string[];
  onDone: () => Promise<unknown>;
  onLater: () => void;
}) {
  const manualPreference = useRef(false);
  const [gender, setGender] = useState<Gender>(
    user.profile.gender ?? "unspecified",
  );
  const [interestedIn, setInterestedIn] = useState<InterestedIn>(
    user.preferences.interestedIn ?? "all",
  );
  const [step, setStep] = useState(0),
    [selected, setSelected] = useState(user.profile.interests),
    [name, setName] = useState(value(user.profile, "display_name")),
    [birth, setBirth] = useState(value(user.profile, "birth_date")),
    [city, setCity] = useState(value(user.profile, "city")),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  async function basic(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const existing = user.profile.properties;
      const properties: Property[] = [
        { name: "display_name", value: name.trim(), visible: true },
        {
          name: "birth_date",
          value: birth,
          visible:
            existing.find((p) => p.name === "birth_date")?.visible ?? false,
        },
        {
          name: "city",
          value: city.trim(),
          visible: existing.find((p) => p.name === "city")?.visible ?? true,
        },
        {
          name: "bio",
          value: value(user.profile, "bio"),
          visible: existing.find((p) => p.name === "bio")?.visible ?? true,
        },
      ];
      await api("/profiles/me", "PUT", {
        properties,
        interests: selected,
        gender,
      });
      await api("/preferences/me", "PUT", {
        ...user.preferences,
        interestedIn,
      });
      await onDone();
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Не получилось сохранить профиль.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="onboarding-screen">
      <AmbientBackdrop />
      <header>
        <a className="brand" href="/" aria-label="Nexus">
          <img src="/nexus-mark.svg" alt="" />
          nexus
        </a>
        <span>Знакомства на твоей волне</span>
        <button className="text-button" onClick={onLater} disabled={busy}>
          Позже
        </button>
      </header>
      <main className="onboarding-content">
        <div className="onboarding-steps" aria-label="Шаги знакомства">
          {["Интересы", "Анкета"].map((label, i) => (
            <span
              className={i === step ? "active" : i < step ? "done" : ""}
              key={label}
            >
              <b>{i < step ? <Check size={13} /> : i + 1}</b>
              {label}
            </span>
          ))}
        </div>
        {invitation}
        {step === 0 ? (
          <section className="onboarding-intro">
            <WaveGuide compact>
              <p>
                Привет, я Некс. Выбери то, что тебе близко — это только начало,
                не ярлык навсегда.
              </p>
            </WaveGuide>
            <span className="eyebrow">
              <Sparkles size={14} />
              НАЧНЁМ С ТОГО, ЧТО ЦЕПЛЯЕТ
            </span>
            <h1>
              Что тебя увлекает<span className="dot">?</span>
            </h1>
            <p>
              Не нужно определять себя навсегда. Выбери несколько тем — или
              начни без них.
            </p>
            <InterestPicker
              items={interests}
              selected={selected}
              onChange={setSelected}
            />
            <small>{selected.length}/10 · темы будут видны в анкете</small>
            <div className="onboarding-actions">
              <button
                className="primary"
                disabled={busy}
                onClick={() => setStep(1)}
              >
                {selected.length ? "Это моя волна" : "Пока без списка"}
                <ArrowRight size={18} />
              </button>
            </div>
          </section>
        ) : (
          <section className="onboarding-basics">
            <WaveGuide compact>
              <p>Укажи город и выбери, с кем хочешь познакомиться.</p>
            </WaveGuide>
            <span className="eyebrow">ДОБАВИМ НЕМНОГО КОНТЕКСТА</span>
            <h1>
              Как к тебе обращаться<span className="dot">?</span>
            </h1>
            <p>
              После сохранения добавь фото. Модератор проверит анкету и снимки
              перед публикацией.
            </p>
            <form onSubmit={basic}>
              <label>
                Твоё имя
                <input
                  required
                  maxLength={60}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoComplete="given-name"
                  placeholder="Как тебя зовут?"
                />
              </label>
              <div className="basics-grid">
                <label>
                  Дата рождения
                  <input
                    required
                    type="date"
                    value={birth}
                    onChange={(e) => setBirth(e.target.value)}
                    autoComplete="bday"
                  />
                </label>
                <label>
                  Город
                  <input
                    required
                    maxLength={80}
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    autoComplete="address-level2"
                    placeholder="Твой город"
                  />
                </label>
              </div>
              <small>
                Только для совершеннолетних. Дата рождения скрыта по умолчанию.
              </small>
              <div className="basics-grid gender-fields">
                <GenderField
                  value={gender}
                  onChange={(next) => {
                    setGender(next);
                    if (!manualPreference.current)
                      setInterestedIn(
                        next === "male"
                          ? "female"
                          : next === "female"
                            ? "male"
                            : "all",
                      );
                  }}
                />
                <InterestedInField
                  value={interestedIn}
                  onChange={(next) => {
                    manualPreference.current = true;
                    setInterestedIn(next);
                  }}
                />
              </div>
              {error && (
                <p role="alert" className="photo-error">
                  {error}
                </p>
              )}
              <div className="onboarding-actions">
                <button
                  type="button"
                  className="text-button"
                  onClick={() => setStep(0)}
                  disabled={busy}
                >
                  <ArrowLeft size={16} />
                  Назад
                </button>
                <button className="primary" disabled={busy}>
                  {busy ? "Сохраняем…" : "Давай познакомимся"}
                  <ArrowRight size={17} />
                </button>
              </div>
            </form>
          </section>
        )}
      </main>
      <footer>Тесты для подбора можно пройти в любое время.</footer>
    </div>
  );
}
