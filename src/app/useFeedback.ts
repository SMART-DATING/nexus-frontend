import { useEffect, useState } from "react";
export function useFeedback() {
  const [toast, setToast] = useState("");
  const [error, setError] = useState("");
  function report(e: unknown) {
    setError(
      e instanceof Error ? e.message : "Не удалось подключиться к серверу",
    );
  }
  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => setToast(""), 4500);
      return () => clearTimeout(t);
    }
  }, [toast]);

  return { toast, error, setError, setToast, report };
}
export type Feedback = ReturnType<typeof useFeedback>;
