"use client";

import { useEffect, useRef } from "react";
import { EnquiryForm } from "@/components/EnquiryForm";

type Props = {
  open: boolean;
  onClose: () => void;
  defaultService?: string;
};

export function QuoteDialog({ open, onClose, defaultService }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    }

    if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  if (!open) {
    return null;
  }

  return (
    <dialog
      ref={dialogRef}
      className="w-[min(100%-1.5rem,36rem)] rounded-2xl border border-line bg-white p-0 text-ink shadow-xl backdrop:bg-ink/50"
      onClose={onClose}
      aria-labelledby="quote-dialog-title"
    >
      <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4">
        <div className="min-w-0 pr-2">
          <h2 id="quote-dialog-title" className="text-xl font-semibold">
            Discuss your requirement
          </h2>
          <p className="mt-1 text-sm text-muted">
            Share a few details and we will reply with a quote.
          </p>
        </div>
        <button
          type="button"
          className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-lg border border-line px-3"
          onClick={onClose}
        >
          Close
        </button>
      </div>
      <div className="px-5 py-5">
        <EnquiryForm defaultService={defaultService} compact />
      </div>
    </dialog>
  );
}
