"use client";

import { FormEvent, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { siteConfig } from "@/data/site";
import { services } from "@/data/services";
import { trackEvent } from "@/lib/analytics";

type Props = {
  defaultService?: string;
  compact?: boolean;
  dialog?: boolean;
  onSuccess?: () => void;
};

const initialState = {
  name: "",
  mobile: "",
  service: "",
  area: "",
  preferredDate: "",
  message: "",
  consent: false,
  company: "",
};

export function EnquiryForm({
  defaultService = "",
  compact = false,
  dialog = false,
  onSuccess,
}: Props) {
  const router = useRouter();
  const [form, setForm] = useState({ ...initialState, service: defaultService });
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const serviceOptions = useMemo(
    () => services.map((service) => ({ value: service.slug, label: service.name })),
    [],
  );

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!form.consent) {
      setError("Please confirm that we may contact you about this enquiry.");
      return;
    }

    setPending(true);

    try {
      const response = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await response.json()) as { ok?: boolean; message?: string };

      if (!response.ok || !data.ok) {
        setError(data.message ?? "The enquiry could not be sent. Please call or WhatsApp us.");
        return;
      }

      trackEvent("form_submit", { service: form.service || "general" });
      setForm({ ...initialState, service: defaultService });

      if (onSuccess) {
        onSuccess();
        return;
      }

      router.push("/thank-you");
    } catch {
      setError("The enquiry could not be sent. Please call or WhatsApp us.");
    } finally {
      setPending(false);
    }
  }

  const fieldClass =
    "mt-1 w-full rounded-xl border border-line bg-white px-3 py-3 text-base text-ink";
  const twoColumn = dialog || !compact;

  return (
    <form
      onSubmit={onSubmit}
      className={dialog ? "flex min-h-0 flex-1 flex-col" : "space-y-4"}
      noValidate
    >
      <div className={dialog ? "min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-5" : "space-y-4"}>
        <div className={twoColumn ? "grid gap-4 sm:grid-cols-2" : "grid gap-4"}>
          <label className="block text-sm font-semibold">
            Name
            <input
              className={fieldClass}
              name="name"
              autoComplete="name"
              autoFocus={dialog}
              required
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
            />
          </label>
          <label className="block text-sm font-semibold">
            Mobile
            <input
              className={fieldClass}
              name="mobile"
              type="tel"
              inputMode="numeric"
              autoComplete="tel"
              required
              value={form.mobile}
              onChange={(event) => setForm({ ...form, mobile: event.target.value })}
            />
          </label>
          <label className="block text-sm font-semibold">
            Service
            <select
              className={fieldClass}
              name="service"
              required
              value={form.service}
              onChange={(event) => setForm({ ...form, service: event.target.value })}
            >
              <option value="">Select a service</option>
              {serviceOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm font-semibold">
            Area
            <select
              className={fieldClass}
              name="area"
              required
              value={form.area}
              onChange={(event) => setForm({ ...form, area: event.target.value })}
            >
              <option value="">Select area</option>
              {siteConfig.serviceAreas.map((area) => (
                <option key={area} value={area}>
                  {area}
                </option>
              ))}
            </select>
          </label>
          <label className={`block text-sm font-semibold ${twoColumn ? "sm:col-span-2" : ""}`}>
            Preferred date
            <input
              className={fieldClass}
              name="preferredDate"
              type="date"
              required
              value={form.preferredDate}
              onChange={(event) => setForm({ ...form, preferredDate: event.target.value })}
            />
          </label>
          <label className={`block text-sm font-semibold ${twoColumn ? "sm:col-span-2" : ""}`}>
            Message <span className="font-normal text-muted">(optional)</span>
            <textarea
              className={`${fieldClass} ${dialog ? "min-h-20" : "min-h-28"}`}
              name="message"
              value={form.message}
              onChange={(event) => setForm({ ...form, message: event.target.value })}
            />
          </label>
        </div>

        <div className="hidden" aria-hidden="true">
          <label>
            Company
            <input
              tabIndex={-1}
              autoComplete="off"
              value={form.company}
              onChange={(event) => setForm({ ...form, company: event.target.value })}
            />
          </label>
        </div>
      </div>

      <div
        className={
          dialog
            ? "space-y-3 border-t border-line bg-white px-5 py-4"
            : "space-y-4"
        }
      >
        <label className="flex items-start gap-3 text-sm leading-6">
          <input
            className="mt-1 h-5 w-5"
            type="checkbox"
            checked={form.consent}
            onChange={(event) => setForm({ ...form, consent: event.target.checked })}
            required
          />
          <span>
            I agree that {siteConfig.brandName} may contact me about this enquiry. See the{" "}
            <a className="font-semibold text-teal underline" href="/privacy-policy">
              privacy policy
            </a>
            .
          </span>
        </label>

        {error ? (
          <p className="rounded-xl bg-red-50 px-3 py-3 text-sm text-danger" role="alert">
            {error}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={pending}
          className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-teal px-5 py-3 text-base font-semibold text-white hover:bg-teal-dark disabled:opacity-70"
        >
          {pending ? "Sending enquiry..." : "Send enquiry"}
        </button>
      </div>
    </form>
  );
}
