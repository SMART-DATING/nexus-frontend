import { useState } from "react";
import { LockKeyhole, Check } from "lucide-react";
import type { User, Gender, Property } from "../shared/api";
import { ProfileAvatar as Avatar } from "./ProfileAvatar";
import { GenderField } from "./GenderFields";
export function ProfileEditor({
  user,
  busy,
  onSave,
}: {
  user: User;
  busy: boolean;
  onSave: (p: {
    properties: Property[];
    interests: string[];
    gender: Gender;
  }) => void;
}) {
  const [gender, setGender] = useState<Gender>(
    user.profile.gender ?? "unspecified",
  );
  const [props, setProps] = useState<Property[]>(
    ["display_name", "bio", "birth_date", "city"].map(
      (name) =>
        user.profile.properties.find((p) => p.name === name) || {
          name,
          value: "",
          visible: name !== "birth_date",
        },
    ),
  );
  const labels: Record<string, string> = {
    display_name: "Как вас зовут",
    bio: "Короткая подпись (необязательно)",
    birth_date: "Дата рождения",
    city: "Город",
  };
  function update(name: string, data: Partial<Property>) {
    setProps((old) =>
      old.map((p) => (p.name === name ? { ...p, ...data } : p)),
    );
  }
  return (
    <form
      className="profile-form"
      onSubmit={(e) => {
        e.preventDefault();
        onSave({
          properties: props,
          interests: user.profile.interests,
          gender,
        });
      }}
    >
      <div className="form-intro">
        <Avatar profile={{ ...user.profile, properties: props }} large />
        <div>
          <h2>Твоя анкета</h2>
          <p>
            Скрытые поля видны только вам. Дата рождения используется для
            подбора.
          </p>
        </div>
      </div>
      <div className="fields">
        {props.map((p) => (
          <div className={p.name === "bio" ? "wide" : ""} key={p.name}>
            <label>
              {labels[p.name]}
              {p.name === "bio" ? (
                <textarea
                  rows={2}
                  maxLength={1000}
                  value={p.value}
                  onChange={(e) => update(p.name, { value: e.target.value })}
                />
              ) : (
                <input
                  required
                  type={p.name === "birth_date" ? "date" : "text"}
                  maxLength={p.name === "display_name" ? 60 : 80}
                  value={p.value}
                  onChange={(e) => update(p.name, { value: e.target.value })}
                />
              )}
            </label>
          </div>
        ))}
      </div>
      <div className="gender-fields">
        <GenderField value={gender} onChange={setGender} />
      </div>
      <details className="privacy-settings">
        <summary>
          <LockKeyhole size={17} />
          Что видно другим
        </summary>
        <p>
          Имя видно всегда. Остальные поля можно скрыть. Ответы на тесты
          доступны только тебе. После изменений анкету снова проверит модератор.
        </p>
        {props
          .filter((p) => p.name !== "display_name")
          .map((p) => (
            <label className="checkbox" key={p.name}>
              <input
                type="checkbox"
                checked={p.visible}
                onChange={(e) => update(p.name, { visible: e.target.checked })}
              />
              Показывать: {labels[p.name].toLowerCase()}
            </label>
          ))}
      </details>
      <button className="primary" disabled={busy}>
        {busy ? "Сохраняем…" : "Сохранить профиль"}
        <Check size={17} />
      </button>
    </form>
  );
}
