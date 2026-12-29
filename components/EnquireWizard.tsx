"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { siteConfig } from "@/data/site";
import { services } from "@/data/services";
import { enquireHref } from "@/lib/enquireHref";

type Option = { label: string; value: string };
type ShowIf = { key: string; equals?: string; contains?: string };
type Question = {
  key: string;
  label: string;
  type: string;
  step: number;
  step_title: string;
  is_required: boolean;
  help_text?: string | null;
  show_if?: ShowIf | null;
  options: Option[];
};
type Estimate = {
  prices_visible: boolean;
  billing: string;
  minutes_min: number;
  minutes_typical: number;
  minutes_max: number;
  visits_per_month: number;
  assumptions: string[];
  lines: { name: string; quantity: number; unit: string; minutes_typical: number }[];
  quote_note: string;
  one_time_min_paise?: number | null;
  one_time_max_paise?: number | null;
  monthly_min_paise?: number | null;
  monthly_max_paise?: number | null;
};

const fieldClass =
  "mt-1 w-full rounded-xl border border-line bg-white px-3 py-3 text-base text-ink";

function rupees(paise?: number | null) {
  if (!paise) {
    return "";
  }
  return `₹${Math.round(paise / 100).toLocaleString("en-IN")}`;
}

function visible(question: Question, answers: Record<string, string | string[]>) {
  if (!question.show_if) {
    return true;
  }
  const current = answers[question.show_if.key];
  if (question.show_if.equals) {
    return String(current ?? "") === question.show_if.equals;
  }
  if (question.show_if.contains) {
    return Array.isArray(current) && current.includes(question.show_if.contains);
  }
  return true;
}

export function EnquireWizard({ defaultService = "" }: { defaultService?: string }) {
  const router = useRouter();
  const [service, setService] = useState(defaultService);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<string, string | string[]>>({});
  const [photos, setPhotos] = useState<FileList | null>(null);
  const [stepIndex, setStepIndex] = useState(0);
  const [estimate, setEstimate] = useState<Estimate | null>(null);
  const [contact, setContact] = useState({
    name: "",
    email: "",
    mobile: "",
    consent: false,
    company: "",
  });
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const steps = useMemo(() => {
    const titles = new Map<number, string>();
    questions.forEach((question) => titles.set(question.step, question.step_title));
    return [...titles.entries()].sort((a, b) => a[0] - b[0]);
  }, [questions]);

  const currentStep = steps[stepIndex]?.[0];
  const currentQuestions = questions.filter(
    (question) => question.step === currentStep && visible(question, answers),
  );
  const onEstimateStep = steps.length > 0 && stepIndex === steps.length;
  const onContactStep = steps.length > 0 && stepIndex === steps.length + 1;

  useEffect(() => {
    if (!service) {
      setQuestions([]);
      return;
    }

    let cancelled = false;
    fetch(`/api/questionnaires/${service}`)
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.message ?? "The questionnaire could not be loaded.");
        }
        if (!cancelled) {
          setQuestions(data.questionnaire.questions ?? []);
          setAnswers({});
          setEstimate(null);
          setStepIndex(0);
        }
      })
      .catch((loadError: Error) => {
        if (!cancelled) {
          setError(loadError.message);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [service]);

  function setAnswer(key: string, value: string | string[]) {
    setAnswers((current) => ({ ...current, [key]: value }));
  }

  function missingRequired(list: Question[]) {
    return list.find((question) => {
      if (!question.is_required || question.type === "photos") {
        return false;
      }
      const value = answers[question.key];
      return value === undefined || value === "" || (Array.isArray(value) && value.length === 0);
    });
  }

  async function loadEstimate() {
    setPending(true);
    setError("");
    try {
      const response = await fetch("/api/estimates/preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ service, answers }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.message ?? "The estimate could not be prepared.");
        return false;
      }
      setEstimate(data.estimate);
      return true;
    } catch {
      setError("The estimate could not be prepared. Please call or WhatsApp us.");
      return false;
    } finally {
      setPending(false);
    }
  }

  async function goNext() {
    setError("");
    if (!service) {
      setError("Please select a service.");
      return;
    }
    if (!onEstimateStep && !onContactStep) {
      const missing = missingRequired(currentQuestions);
      if (missing) {
        setError(`${missing.label} is required.`);
        return;
      }
      if (stepIndex === steps.length - 1) {
        const ok = await loadEstimate();
        if (!ok) {
          return;
        }
      }
      setStepIndex((value) => value + 1);
      return;
    }
    if (onEstimateStep) {
      setStepIndex((value) => value + 1);
    }
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");

    if (!contact.consent) {
      setError("Please confirm that we may contact you about this enquiry.");
      return;
    }

    setPending(true);
    try {
      const payload = {
        service,
        name: contact.name,
        email: contact.email,
        mobile: contact.mobile.replace(/\D/g, "").slice(-10),
        area: String(answers.area ?? ""),
        consent: true,
        answers,
        company: contact.company,
      };

      let response: Response;
      if (photos && photos.length > 0) {
        const form = new FormData();
        Object.entries(payload).forEach(([key, value]) => {
          if (key === "answers") {
            form.append("answers", JSON.stringify(value));
            return;
          }
          form.append(key, String(value));
        });
        Array.from(photos).forEach((file) => form.append("photos[]", file));
        response = await fetch("/api/leads", { method: "POST", body: form });
      } else {
        response = await fetch("/api/leads", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }

      const data = await response.json();
      if (!response.ok || !data.ok) {
        const firstError = data.errors ? Object.values(data.errors)[0] : null;
        setError(
          (Array.isArray(firstError) ? firstError[0] : data.message) ??
            "The enquiry could not be sent. Please call or WhatsApp us.",
        );
        return;
      }

      router.push(`/verify?lead=${data.lead_id}`);
    } catch {
      setError("The enquiry could not be sent. Please call or WhatsApp us.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5 pb-24 md:pb-0" noValidate>
      <label className="block text-sm font-semibold">
        Service
        <select
          className={fieldClass}
          value={service}
          onChange={(event) => {
            const nextService = event.target.value;
            setService(nextService);
            router.replace(enquireHref(nextService));
          }}
        >
          <option value="">Select a service</option>
          {services.map((item) => (
            <option key={item.slug} value={item.slug}>
              {item.name}
            </option>
          ))}
        </select>
      </label>

      {steps.length > 0 ? (
        <p className="text-sm text-muted">
          Step {Math.min(stepIndex + 1, steps.length + 2)} of {steps.length + 2}
          {currentStep && !onEstimateStep && !onContactStep ? ` · ${steps[stepIndex][1]}` : ""}
          {onEstimateStep ? " · Estimate" : ""}
          {onContactStep ? " · Your details" : ""}
        </p>
      ) : null}

      {!onEstimateStep && !onContactStep
        ? currentQuestions.map((question) => (
            <div key={question.key}>
              {question.type === "multiselect" ? (
                <fieldset>
                  <legend className="text-sm font-semibold">{question.label}</legend>
                  <div className="mt-2 grid gap-2">
                    {question.options.map((option) => {
                      const selected = Array.isArray(answers[question.key])
                        ? (answers[question.key] as string[])
                        : [];
                      return (
                        <label key={option.value} className="flex items-center gap-3 text-sm">
                          <input
                            type="checkbox"
                            className="h-5 w-5"
                            checked={selected.includes(option.value)}
                            onChange={(event) => {
                              const next = event.target.checked
                                ? [...selected, option.value]
                                : selected.filter((value) => value !== option.value);
                              setAnswer(question.key, next);
                            }}
                          />
                          {option.label}
                        </label>
                      );
                    })}
                  </div>
                </fieldset>
              ) : question.type === "photos" ? (
                <label className="block text-sm font-semibold">
                  {question.label}
                  <input
                    className={fieldClass}
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={(event) => setPhotos(event.target.files)}
                  />
                </label>
              ) : question.type === "select" ? (
                <label className="block text-sm font-semibold">
                  {question.label}
                  <select
                    className={fieldClass}
                    value={String(answers[question.key] ?? "")}
                    onChange={(event) => setAnswer(question.key, event.target.value)}
                  >
                    <option value="">Select</option>
                    {question.options.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </label>
              ) : question.type === "textarea" ? (
                <label className="block text-sm font-semibold">
                  {question.label}
                  <textarea
                    className={`${fieldClass} min-h-28`}
                    value={String(answers[question.key] ?? "")}
                    onChange={(event) => setAnswer(question.key, event.target.value)}
                  />
                </label>
              ) : (
                <label className="block text-sm font-semibold">
                  {question.label}
                  <input
                    className={fieldClass}
                    type={question.type === "number" ? "number" : question.type}
                    value={String(answers[question.key] ?? "")}
                    onChange={(event) => setAnswer(question.key, event.target.value)}
                  />
                </label>
              )}
              {question.help_text ? <p className="mt-1 text-sm text-muted">{question.help_text}</p> : null}
            </div>
          ))
        : null}

      {onEstimateStep && estimate ? (
        <div className="space-y-4 rounded-2xl border border-line bg-white p-4">
          <h2 className="text-xl font-semibold">Estimate</h2>
          <p className="text-sm text-muted">{estimate.quote_note}</p>
          <p>
            Time range: {estimate.minutes_min} to {estimate.minutes_max} minutes
            {estimate.billing === "monthly" ? " per visit or day, before monthly total" : ""}.
          </p>
          {estimate.prices_visible ? (
            <p className="text-lg font-semibold">
              {estimate.billing === "monthly"
                ? `${rupees(estimate.monthly_min_paise)} to ${rupees(estimate.monthly_max_paise)} per month`
                : `${rupees(estimate.one_time_min_paise)} to ${rupees(estimate.one_time_max_paise)}`}
            </p>
          ) : (
            <p className="font-semibold">Final quote after confirmation. Rates are not shown yet.</p>
          )}
          <ul className="list-disc space-y-1 pl-5 text-sm">
            {estimate.lines.map((line) => (
              <li key={line.name}>
                {line.name}: {line.quantity} {line.unit}
              </li>
            ))}
          </ul>
          <ul className="list-disc space-y-1 pl-5 text-sm text-muted">
            {estimate.assumptions.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      ) : null}

      {onContactStep ? (
        <div className="space-y-4">
          <label className="block text-sm font-semibold">
            Name
            <input
              className={fieldClass}
              value={contact.name}
              onChange={(event) => setContact({ ...contact, name: event.target.value })}
              autoComplete="name"
            />
          </label>
          <label className="block text-sm font-semibold">
            Email
            <input
              className={fieldClass}
              type="email"
              value={contact.email}
              onChange={(event) => setContact({ ...contact, email: event.target.value })}
              autoComplete="email"
            />
          </label>
          <label className="block text-sm font-semibold">
            Mobile
            <input
              className={fieldClass}
              type="tel"
              inputMode="numeric"
              value={contact.mobile}
              onChange={(event) => setContact({ ...contact, mobile: event.target.value })}
              autoComplete="tel"
            />
          </label>
          <div className="hidden" aria-hidden="true">
            <label>
              Company
              <input
                tabIndex={-1}
                autoComplete="off"
                value={contact.company}
                onChange={(event) => setContact({ ...contact, company: event.target.value })}
              />
            </label>
          </div>
          <label className="flex items-start gap-3 text-sm leading-6">
            <input
              className="mt-1 h-5 w-5"
              type="checkbox"
              checked={contact.consent}
              onChange={(event) => setContact({ ...contact, consent: event.target.checked })}
            />
            <span>
              I agree that {siteConfig.brandName} may contact me about this enquiry. See the{" "}
              <a className="font-semibold text-teal underline" href="/privacy-policy">
                privacy policy
              </a>
              .
            </span>
          </label>
        </div>
      ) : null}

      {error ? (
        <p className="rounded-xl bg-red-50 px-3 py-3 text-sm text-danger" role="alert">
          {error}
        </p>
      ) : null}

      <div className="flex flex-col gap-3 sm:flex-row">
        {stepIndex > 0 ? (
          <button
            type="button"
            className="inline-flex min-h-12 items-center justify-center rounded-xl border border-line px-5 py-3 font-semibold"
            onClick={() => setStepIndex((value) => Math.max(0, value - 1))}
          >
            Back
          </button>
        ) : null}
        {onContactStep ? (
          <button
            type="submit"
            disabled={pending}
            className="inline-flex min-h-12 flex-1 items-center justify-center rounded-xl bg-teal px-5 py-3 font-semibold text-white hover:bg-teal-dark disabled:opacity-70"
          >
            {pending ? "Sending..." : "Send questionnaire"}
          </button>
        ) : (
          <button
            type="button"
            disabled={pending}
            onClick={goNext}
            className="inline-flex min-h-12 flex-1 items-center justify-center rounded-xl bg-teal px-5 py-3 font-semibold text-white hover:bg-teal-dark disabled:opacity-70"
          >
            {pending ? "Please wait..." : "Continue"}
          </button>
        )}
      </div>
    </form>
  );
}
