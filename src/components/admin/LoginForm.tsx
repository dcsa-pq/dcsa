"use client";

import { useActionState } from "react";
import { loginAction, type LoginActionState } from "@/app/admin/actions/auth";
import { INPUT_CLASS, StatusBanner } from "@/components/admin/AdminFormPrimitives";

const initialState: LoginActionState = {};

export function LoginForm({ initialError }: { initialError?: string }) {
  const [state, formAction, isPending] = useActionState(loginAction, initialState);
  const displayError = state?.error || initialError;

  return (
    <form action={formAction} className="space-y-5">
      {displayError && <StatusBanner kind="error" message={displayError} />}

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
