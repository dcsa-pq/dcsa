"use client";

import { useRef, useState, useTransition } from "react";
import { loginAction, type LoginActionState } from "@/app/admin/actions/auth";
import { INPUT_CLASS, StatusBanner } from "@/components/admin/AdminFormPrimitives";

export function LoginForm({ initialError }: { initialError?: string }) {
  const [errorMessage, setErrorMessage] = useState<string | undefined>(initialError);
  const [isPending, startTransition] = useTransition();
  const submitLockRef = useRef(false);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitLockRef.current || isPending) return;

    const formData = new FormData(event.currentTarget);
    submitLockRef.current = true;
    setErrorMessage(undefined);

    startTransition(async () => {
      try {
        const result: LoginActionState | undefined = await loginAction({}, formData);
        if (result?.error) {
          setErrorMessage(result.error);
        }
      } catch (err) {
        if (
          err instanceof Error &&
          "digest" in err &&
          typeof (err as { digest?: unknown }).digest === "string" &&
          (err as { digest: string }).digest.startsWith("NEXT_REDIRECT")
        ) {
          throw err;
        }
        setErrorMessage("Sign-in request was interrupted. Please refresh to check your session.");
      } finally {
        submitLockRef.current = false;
      }
    });
  };

  const clearError = () => {
    if (errorMessage) setErrorMessage(undefined);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {errorMessage && !isPending && <StatusBanner kind="error" message={errorMessage} />}

      <div className="space-y-1.5">
        <label
          htmlFor="admin-email"
          className="block text-[13px] font-semibold uppercase tracking-[0.06em] text-text-primary"
        >
          Email Address
        </label>
        <input
          id="admin-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          defaultValue=""
          onChange={clearError}
          placeholder="admin@dcsaparanaque.edu.ph"
          className={INPUT_CLASS}
        />
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="admin-password"
          className="block text-[13px] font-semibold uppercase tracking-[0.06em] text-text-primary"
        >
          Password
        </label>
        <input
          id="admin-password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          defaultValue=""
          onChange={clearError}
          className={INPUT_CLASS}
        />
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="w-full border border-brand-maroon bg-brand-maroon px-5 py-3 text-[13px] font-semibold uppercase tracking-[0.08em] text-text-inverse transition-colors hover:bg-brand-maroon-dark disabled:opacity-60"
      >
        {isPending ? "Signing In..." : "Sign In to Admin"}
      </button>

      <p className="border-t border-border-hairline pt-4 text-[13px] leading-relaxed text-text-secondary">
        Invite-only access for authorized DCSA Parañaque staff. Forgot your password? Contact your
        campus system owner to issue a new temporary password.
      </p>
    </form>
  );
}
