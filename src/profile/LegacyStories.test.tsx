import { it, expect, vi, afterEach } from "vitest";
import { render, cleanup, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { api } from "../shared/api";
import { LegacyStories } from "./LegacyStories";
vi.mock("../shared/api", () => ({ api: vi.fn() }));
afterEach(() => {
  cleanup();
  vi.resetAllMocks();
});
it("loads private stories on demand and deletes only after confirmation", async () => {
  const changed = vi.fn().mockResolvedValue(undefined);
  vi.mocked(api)
    .mockResolvedValueOnce({
      items: [{ id: 2, title: "Вечер", content: "Старый текст" }],
    })
    .mockResolvedValueOnce(undefined);
  render(<LegacyStories onChanged={changed} />);
  expect(api).not.toHaveBeenCalled();
  const click = async (name: string) =>
    userEvent.click(await screen.findByRole("button", { name }));
  await click("Показать архив");
  await screen.findByText("Старый текст");
  await click("Удалить рассказ");
  await click("Отмена");
  expect(api).toHaveBeenCalledTimes(1);
  await click("Удалить рассказ");
  await click("Удалить навсегда");
  await waitFor(() => expect(changed).toHaveBeenCalledOnce());
  expect(api).toHaveBeenLastCalledWith("/contexts/me/2", "DELETE");
  expect(screen.queryByText("Старый текст")).toBeNull();
});
