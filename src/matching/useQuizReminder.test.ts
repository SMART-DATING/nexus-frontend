import { afterEach, expect, it, vi } from "vitest";
import { renderHook, act, cleanup } from "@testing-library/react";
import { useQuizReminder } from "./useQuizReminder";
import type { User } from "../shared/api";
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  localStorage.clear();
});
it("reminds only after the due date and defers dismissals per account for a week", () => {
  vi.useFakeTimers();
  const hour = 3600000;
  const next = {
    id: "social",
    title: "Общение",
    availableAt: new Date(Date.now() + hour).toISOString(),
  };
  const { result, rerender } = renderHook(
    (id) =>
      useQuizReminder({
        id,
        profile: { quizProgress: { completed: 1, next } },
      } as User),
    { initialProps: 1 },
  );
  const advance = (ms: number) =>
    act(() => {
      vi.advanceTimersByTime(ms);
    });
  advance(hour - 1);
  expect(result.current.pending).toBe(false);
  advance(1);
  expect(result.current.pending).toBe(true);
  act(() => result.current.dismiss());
  advance(30000);
  expect(result.current.pending).toBe(false);
  rerender(2);
  advance(30000);
  expect(result.current.pending).toBe(true);
  rerender(1);
  advance(hour * 168 - 60001);
  expect(result.current.pending).toBe(false);
  advance(1);
  expect(result.current.pending).toBe(true);
});
