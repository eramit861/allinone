"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { EnquiryForm } from "@/components/EnquiryForm";
import { services } from "@/data/services";

type Props = {
  open: boolean;
  onClose: () => void;
  defaultService?: string;
};

function resolveServiceSlug(value?: string) {
  if (!value) return "";
  return (
    services.find((service) => service.slug === value || service.name === value)?.slug ?? ""
  );
}

export function QuoteDialog({ open, onClose, defaultService }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const serviceSlug = resolveServiceSlug(defaultService);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
      dialog.querySelector<HTMLInputElement>('input[name="name"]')?.focus();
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
      className="quote-dialog text-ink"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === dialogRef.current) {
          onClose();
        }
      }}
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
          className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg border border-line text-xl leading-none"
          onClick={onClose}
          aria-label="Close"
        >
          ×
        </button>
      </div>
      <EnquiryForm
        defaultService={serviceSlug}
        dialog
        onSuccess={() => {
          onClose();
          router.push("/thank-you");
        }}
      />
    </dialog>
  );
}
