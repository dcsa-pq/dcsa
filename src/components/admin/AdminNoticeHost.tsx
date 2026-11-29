"use client";

import { useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, X } from "lucide-react";

export interface AdminNoticeDetail {
  kind: "error" | "success" | "info";
  message: string;
}

const ADMIN_NOTICE_EVENT = "dcsa-admin-notice";

export function emitAdminNotice(detail: AdminNoticeDetail): void {
  if (typeof window === "undefined") return;
  // Defer past the current React effect flush so parent hosts catch mount-time banners too.
  queueMicrotask(() => {
    window.dispatchEvent(new CustomEvent<AdminNoticeDetail>(ADMIN_NOTICE_EVENT, { detail }));
  });
}

export function AdminNoticeHost() {
  const [notice, setNotice] = useState<(AdminNoticeDetail & { id: number }) | null>(null);

  useEffect(() => {
    let seq = 0;
    const onNotice = (event: Event) => {
      const custom = event as CustomEvent<AdminNoticeDetail>;
      if (!custom.detail?.message) return;
      seq += 1;
      setNotice({ ...custom.detail, id: seq });
    };

    window.addEventListener(ADMIN_NOTICE_EVENT, onNotice);
    return () => window.removeEventListener(ADMIN_NOTICE_EVENT, onNotice);
  }, []);

  useEffect(() => {
    if (!notice || notice.kind === "error") return;
    const timer = window.setTimeout(() => {
      setNotice((current) => (current?.id === notice.id ? null : current));
    }, 5000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  if (!notice) return null;

  const isError = notice.kind === "error";
  const styles = isError
    ? "border-brand-maroon bg-[#FDF3F3] text-brand-maroon"
    : notice.kind === "success"
      ? "border-[#166534] bg-[#F0FDF4] text-[#166534]"
      : "border-brand-blue bg-[#F4F5FA] text-brand-blue";

  const heading = isError
    ? "Could Not Save Changes"
    : notice.kind === "success"
      ? "Changes Saved"
      : "Notice";

  return (
    <div
      key={notice.id}
      role={isError ? "alert" : "status"}
      aria-live="polite"
      className={`dcsa-panel-enter fixed right-5 bottom-5 z-50 flex w-[min(420px,calc(100vw-2.5rem))] items-start gap-3 border px-4 py-3.5 shadow-[0_12px_28px_rgba(0,0,0,0.16)] ${styles}`}
    >
      {isError ? (
        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
      ) : (
        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
      )}
      <div className="min-w-0 flex-1">
        <p className="text-[12px] font-bold uppercase tracking-[0.08em]">{heading}</p>
        <p className="mt-0.5 text-[14px] font-medium leading-snug">{notice.message}</p>
      </div>
      <button
        type="button"
        onClick={() => setNotice(null)}
        aria-label="Dismiss save notice"
        className="shrink-0 p-0.5 opacity-75 transition-opacity hover:opacity-100"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
