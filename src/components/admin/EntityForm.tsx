"use client";
import { useActionState, useEffect, useRef } from "react";
import { btnGold } from "./ui";

type Action = (s: unknown, f: FormData) => Promise<{ error?: string; ok?: boolean }>;

/** A form bound to a server action that returns {error|ok}; resets itself after a successful create. */
export function EntityForm({ action, children, submit, reset = false }: { action: Action; children: React.ReactNode; submit: string; reset?: boolean }) {
  const [state, act, pending] = useActionState(action, null);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state?.ok && reset) ref.current?.reset();
  }, [state, reset]);
  return (
    <form ref={ref} action={act} className="grid gap-3">
      {children}
      {state?.error && <p role="alert" className="text-sm text-[#9B2C2C]">{state.error}</p>}
      {state?.ok && <p role="status" className="text-sm text-[#2F6B3A]">تم الحفظ ✓</p>}
      <button disabled={pending} className={btnGold}>{pending ? "جارٍ الحفظ…" : submit}</button>
    </form>
  );
}
