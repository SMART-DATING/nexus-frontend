import { useState } from "react";
import { api, type User } from "../shared/api";
import { Dialog } from "../shared/Dialog";
import { InterestedInField } from "../profile/GenderFields";
export function PreferencesDialog({
  user,
  onClose,
  onSaved,
}: {
  user: User;
  onClose: () => void;
  onSaved: () => Promise<void>;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return (
    <Dialog
      title="Предпочтения"
      onClose={onClose}
      className="preferences-dialog"
    >
      <form
        className="filter-panel"
        id="preferences-panel"
        onSubmit={async (e) => {
          e.preventDefault();
          const d = new FormData(e.currentTarget);
          setBusy(true);
          try {
            await api("/preferences/me", "PUT", {
              minAge: Number(d.get("minAge")),
              maxAge: Number(d.get("maxAge")),
              interestedIn: d.get("interestedIn"),
            });
            await onSaved();
            onClose();
          } catch (e) {
            setError(e instanceof Error ? e.message : "Не удалось сохранить");
          } finally {
            setBusy(false);
          }
        }}
      >
        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}
        <InterestedInField value={user.preferences.interestedIn ?? "all"} />
        <p className="preference-hint">
          Учитываем выбор обоих людей. При выборе конкретного пола анкеты без
          указанного пола не показываются.
        </p>
        <label>
          Возраст от
          <input
            name="minAge"
            type="number"
            min={18}
            max={100}
            defaultValue={user.preferences.minAge}
            required
          />
        </label>
        <label>
          До
          <input
            name="maxAge"
            type="number"
            min={18}
            max={100}
            defaultValue={user.preferences.maxAge}
            required
          />
        </label>
        <button className="primary" disabled={busy}>
          Применить
        </button>
      </form>
    </Dialog>
  );
}
