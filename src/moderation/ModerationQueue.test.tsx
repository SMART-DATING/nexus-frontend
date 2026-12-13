import { afterEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ModerationQueue } from "./ModerationQueue";
import { api, fetchPhoto } from "../shared/api";
import { installDialogMock } from "../shared/testDialog";
vi.mock("../shared/api", () => ({ api: vi.fn(), fetchPhoto: vi.fn() }));
installDialogMock();
afterEach(() => {
  cleanup();
  vi.resetAllMocks();
  vi.unstubAllGlobals();
});
it.each([true, false])(
  "moderates a particular revision with all photos loaded, approve=%s",
  async (approve) => {
    const revoke = vi.fn();
    vi.stubGlobal("URL", {
      createObjectURL: vi
        .fn()
        .mockReturnValueOnce("blob:a")
        .mockReturnValueOnce("blob:b"),
      revokeObjectURL: revoke,
    });
    vi.mocked(fetchPhoto).mockResolvedValue(new Blob(["photo"]));
    vi.mocked(api)
      .mockResolvedValueOnce([
        {
          userId: 5,
          revision: "v1",
          properties: { display_name: "Лев" },
          interests: [],
          photoIds: [8, 9],
        },
      ])
      .mockResolvedValueOnce(undefined)
      .mockResolvedValueOnce([]);
    render(<ModerationQueue onClose={vi.fn()} />);
    const last = await screen.findByAltText("Фото 2");
    fireEvent.load(screen.getByAltText("Фото 1"));
    expect(
      (screen.getByRole("button", { name: "Подтвердить" }) as HTMLButtonElement)
        .disabled,
    ).toBe(true);
    fireEvent.load(last);
    expect(fetchPhoto).toHaveBeenCalledWith(
      "/moderation/5/photos/9?revision=v1",
    );
    const reject = screen.getByRole("button", {
      name: "Вернуть на доработку",
    }) as HTMLButtonElement;
    expect(reject.disabled).toBe(true);
    if (!approve)
      await userEvent.type(
        screen.getByLabelText("Причина возврата"),
        "Замени фото",
      );
    await userEvent.click(
      approve ? screen.getByRole("button", { name: "Подтвердить" }) : reject,
    );
    await screen.findByText("Все анкеты проверены.");
    expect(api).toHaveBeenCalledWith("/moderation/5", "POST", {
      revision: "v1",
      approve,
      reason: approve ? null : "Замени фото",
    });
    expect(revoke).toHaveBeenCalledTimes(2);
  },
);
