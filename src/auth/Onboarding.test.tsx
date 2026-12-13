import { afterEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Onboarding } from "./Onboarding";
import { api, type User } from "../shared/api";
vi.mock("../shared/api", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../shared/api")>()),
  api: vi.fn(),
}));
const user: User = {
  id: 10,
  email: "new@example.com",
  profile: { userId: 10, properties: [], interests: [], contextCount: 0 },
  preferences: { minAge: 18, maxAge: 60 },
};
afterEach(() => {
  cleanup();
  vi.mocked(api).mockReset();
});
it("saves the opposite preference by default and finishes without a story", async () => {
  const done = vi.fn().mockResolvedValue(undefined);
  render(
    <Onboarding
      user={user}
      interests={["Книги", "Психология"]}
      onDone={done}
      onLater={vi.fn()}
    />,
  );
  await userEvent.click(screen.getByRole("button", { name: "Книги" }));
  await userEvent.click(screen.getByRole("button", { name: "Это моя волна" }));
  fireEvent.change(screen.getByLabelText("Твоё имя"), {
    target: { value: "Лера" },
  });
  fireEvent.change(screen.getByLabelText("Дата рождения"), {
    target: { value: "2002-03-12" },
  });
  fireEvent.change(screen.getByLabelText("Город"), {
    target: { value: "Москва" },
  });
  await userEvent.click(screen.getByRole("combobox", { name: "Твой пол" }));
  await userEvent.click(screen.getByRole("option", { name: "Женщина" }));
  await userEvent.click(
    screen.getByRole("button", { name: "Давай познакомимся" }),
  );
  expect(done).toHaveBeenCalledOnce();
  expect(api).toHaveBeenCalledWith(
    "/profiles/me",
    "PUT",
    expect.objectContaining({
      gender: "female",
      interests: ["Книги"],
      properties: expect.arrayContaining([
        { name: "birth_date", value: "2002-03-12", visible: false },
      ]),
    }),
  );
  expect(api).toHaveBeenCalledWith("/preferences/me", "PUT", {
    minAge: 18,
    maxAge: 60,
    interestedIn: "male",
  });
  expect(api).toHaveBeenCalledTimes(2);
});
it("does not force interest selection", async () => {
  render(
    <Onboarding
      user={user}
      interests={["Книги"]}
      onDone={vi.fn()}
      onLater={vi.fn()}
    />,
  );
  await userEvent.click(
    screen.getByRole("button", { name: "Пока без списка" }),
  );
  expect(screen.getByLabelText("Твоё имя")).toBeTruthy();
  expect(api).not.toHaveBeenCalled();
});
