"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { EstimatePanel } from "@/components/enquire/EstimatePanel";
import { QuestionField } from "@/components/enquire/QuestionField";
import { ChoiceCards } from "@/components/enquire/ChoiceCards";
import { SocietySelector } from "@/components/enquire/SocietySelector";
import { siteConfig, whatsappHref } from "@/data/site";
import { services } from "@/data/services";
import { trackEvent } from "@/lib/analytics";
import { enquireHref } from "@/lib/enquireHref";
import {
  Answers,
  Estimate,
  FLOW_STEPS,
  FlowStepId,
  PACKAGE_PRESETS,
  Question,
  canPreview,
  defaultNumberValue,
  missingRequired,
  questionsForStep,
  storageKey,
} from "@/lib/enquireFlow";
import { AddressDraft, addressPayload, addressSummary, emptyAddress, withServiceCities } from "@/lib/society";

type SavedDraft = {
  answers: Answers;
  society?: string;
  address?: AddressDraft;
  fromAddress?: AddressDraft;
  toAddress?: AddressDraft;
  step: FlowStepId;
};

export function EnquireWizard({ defaultService = "" }: { defaultService?: string }) {
  const router = useRouter();
  const service = defaultService;
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Answers>({});
  const [address, setAddress] = useState<AddressDraft>(emptyAddress());
  const [fromAddress, setFromAddress] = useState<AddressDraft>(emptyAddress());
  const [toAddress, setToAddress] = useState<AddressDraft>(emptyAddress());
  const [photos, setPhotos] = useState<FileList | null>(null);
  const [step, setStep] = useState<FlowStepId>(1);
  const [estimate, setEstimate] = useState<Estimate | null>(null);
  const [estimateError, setEstimateError] = useState("");
  const [estimateLoading, setEstimateLoading] = useState(false);
  const [estimateOpen, setEstimateOpen] = useState(false);
  const [contact, setContact] = useState({
    name: "",
    email: "",
    mobile: "",
    consent: false,
    company: "",
  });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [loadError, setLoadError] = useState("");
  const [loadingQuestions, setLoadingQuestions] = useState(Boolean(defaultService));
  const [pending, setPending] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const stepQuestions = useMemo(
    () => questionsForStep(questions, step, answers),
    [questions, step, answers],
  );
  const tuckedQuestions = useMemo(
    () => questionsForStep(questions, 4, answers),
    [questions, answers],
  );
  const packages = PACKAGE_PRESETS[service] ?? [];
  const addressLines = (
    service === "house-shifting"
      ? [
          addressSummary(fromAddress, String(answers.from_city ?? ""))
            ? `Pickup: ${addressSummary(fromAddress, String(answers.from_city ?? ""))}`
            : "",
          addressSummary(toAddress, String(answers.to_city ?? ""))
            ? `Drop: ${addressSummary(toAddress, String(answers.to_city ?? ""))}`
            : "",
        ]
      : [addressSummary(address, String(answers.area ?? ""))]
  ).filter(Boolean);

  useEffect(() => {
    if (!service) {
      return;
    }

    let cancelled = false;
    fetch(`/api/questionnaires/${service}`)
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.message ?? "The questionnaire could not be loaded.");
        }
        if (cancelled) {
          return;
        }
        const nextQuestions: Question[] = (data.questionnaire.questions ?? []).map((question: Question) =>
          question.key === "area" || question.key === "from_city" || question.key === "to_city"
            ? { ...question, options: withServiceCities(question.options) }
            : question,
        );
        const saved = readDraft(service);
        const nextAnswers = { ...defaultsFor(nextQuestions), ...(saved?.answers ?? {}) };
        setQuestions(nextQuestions);
        setAnswers(nextAnswers);
        setAddress(saved?.address ? { ...emptyAddress(), ...saved.address } : saved?.society ? { ...emptyAddress(), kind: "unlisted", society_name: saved.society } : emptyAddress());
        setFromAddress({ ...emptyAddress(), ...(saved?.fromAddress ?? {}) });
        setToAddress({ ...emptyAddress(), ...(saved?.toAddress ?? {}) });
        setStep(saved?.step ?? 1);
        setEstimate(null);
        setLoadError("");
      })
      .catch((loadFailure: Error) => {
        if (!cancelled) {
          setLoadError(loadFailure.message);
        }
      })
      .finally(() => {
        setLoadingQuestions(false);
      });

    return () => {
      cancelled = true;
    };
  }, [service, reloadKey]);

  useEffect(() => {
    if (!service || questions.length === 0) {
      return;
    }
    const draft: SavedDraft = { answers, address, fromAddress, toAddress, step };
    window.localStorage.setItem(storageKey(service), JSON.stringify(draft));
  }, [answers, address, fromAddress, toAddress, step, service, questions.length]);

  useEffect(() => {
    if (!service) {
      return;
    }
    trackEvent("enquire_step_view", { service, step: FLOW_STEPS[step - 1].title });
  }, [service, step]);

  useEffect(() => {
    if (!service || !canPreview(answers)) {
      return;
    }

    const handle = window.setTimeout(() => {
      setEstimateLoading(true);
      setEstimateError("");
      fetch("/api/estimates/preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ service, answers }),
      })
        .then(async (response) => {
          const data = await response.json();
          if (!response.ok) {
            throw new Error(data.message ?? "The estimate could not be prepared.");
          }
          setEstimate(data.estimate);
          trackEvent("enquire_estimate_view", { service });
        })
        .catch((previewError: Error) => {
          setEstimateError(previewError.message);
        })
        .finally(() => setEstimateLoading(false));
    }, 350);

    return () => window.clearTimeout(handle);
  }, [service, answers]);

  function setAnswer(key: string, value: string | string[]) {
    if (key === "area") {
      setAddress(emptyAddress());
    }
    if (key === "from_city") {
      setFromAddress(emptyAddress());
    }
    if (key === "to_city") {
      setToAddress(emptyAddress());
    }
    setAnswers((current) => ({ ...current, [key]: value }));
    setFieldErrors((current) => {
      const next = { ...current };
      delete next[key];
      return next;
    });
  }

  function applyPackage(presetId: string) {
    const preset = packages.find((item) => item.id === presetId);
    if (!preset) {
      return;
    }
    setAnswers((current) => ({ ...current, ...preset.answers }));
  }

  function removeLine(lineName: string) {
    const lower = lineName.toLowerCase();
    const matchers: { test: string; key: string; clear: string | string[] }[] = [
      { test: "fridge", key: "fridge", clear: "no" },
      { test: "chimney", key: "chimney", clear: "no" },
      { test: "sofa", key: "sofa", clear: "no" },
      { test: "bed", key: "beds", clear: "no" },
      { test: "balcony", key: "balconies", clear: "0" },
      { test: "pet", key: "pets", clear: "no" },
      { test: "carpet", key: "carpet_sqft", clear: "" },
      { test: "glass", key: "glass", clear: "no" },
      { test: "pantry", key: "pantry", clear: "no" },
      { test: "seat shampoo", key: "seat_shampoo", clear: "no" },
      { test: "engine", key: "engine", clear: "no" },
    ];
    const match = matchers.find((item) => lower.includes(item.test));
    if (match) {
      setAnswer(match.key, match.clear);
      return;
    }
    if (Array.isArray(answers.duties)) {
      const duty = questions
        .find((question) => question.key === "duties")
        ?.options.find((option) => lower.includes(option.label.toLowerCase().split(" ")[0]));
      if (duty) {
        setAnswer(
          "duties",
          answers.duties.filter((value) => value !== duty.value),
        );
      }
    }
  }

  function validateStep(current: FlowStepId) {
    const nextErrors: Record<string, string> = {};
    if (current < 4) {
      questionsForStep(questions, current, answers).forEach((question) => {
        if (missingRequired([question], answers)) {
          nextErrors[question.key] = `${question.label} is required.`;
        }
      });
    }
    if (current === 4) {
      if (contact.name.trim().length < 2) {
        nextErrors.name = "Please enter your name.";
      }
      if (!contact.email.includes("@")) {
        nextErrors.email = "Please enter a valid email.";
      }
      if (!/^[6-9]\d{9}$/.test(contact.mobile.replace(/\D/g, "").slice(-10))) {
        nextErrors.mobile = "Please enter a 10-digit mobile number.";
      }
      if (!contact.consent) {
        nextErrors.consent = "Please confirm that we may contact you about this enquiry.";
      }
    }
    setFieldErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  function goNext() {
    setError("");
    if (!service) {
      setError("Please select a service.");
      return;
    }
    if (!validateStep(step)) {
      return;
    }
    trackEvent("enquire_step_complete", { service, step: FLOW_STEPS[step - 1].title });
    setStep((current) => Math.min(4, current + 1) as FlowStepId);
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    if (!validateStep(4)) {
      return;
    }

    setPending(true);
    try {
      const payloadAnswers = { ...answers };
      const payload = {
        service,
        name: contact.name,
        email: contact.email,
        mobile: contact.mobile.replace(/\D/g, "").slice(-10),
        area: String(answers.area ?? ""),
        consent: true,
        answers: payloadAnswers,
        company: contact.company,
        ...addressPayload(address),
        ...(service === "house-shifting" ? { ...addressPayload(fromAddress, "from_"), ...addressPayload(toAddress, "to_") } : {}),
      };

      let response: Response;
      if (photos && photos.length > 0) {
        const form = new FormData();
        Object.entries(payload).forEach(([key, value]) => {
          if (value === undefined || value === null || value === "") {
            return;
          }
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

      window.localStorage.removeItem(storageKey(service));
      trackEvent("enquire_submit", { service });
      trackEvent("form_submit", { service });
      router.push(`/verify?lead=${data.lead_id}&email=${encodeURIComponent(contact.email)}`);
    } catch {
      setError("The enquiry could not be sent. Please call or WhatsApp us.");
    } finally {
      setPending(false);
    }
  }

  if (!defaultService && !service) {
    return (
      <div className="enquire-service-pick">
        <ChoiceCards
          legend="Choose a service"
          name="service"
          value=""
          options={services.map((item) => ({ label: item.name, value: item.slug }))}
          onChange={(slug) => router.push(enquireHref(slug))}
        />
      </div>
    );
  }

  if (loadingQuestions) {
    return <p className="enquire-status">Loading questions...</p>;
  }

  if (loadError) {
    return (
      <div className="enquire-status">
        <p>{loadError}</p>
        <button
          type="button"
          className="enquire-primary"
          onClick={() => {
            setLoadingQuestions(true);
            setLoadError("");
            setReloadKey((value) => value + 1);
          }}
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="enquire-shell">
      <form onSubmit={onSubmit} className="enquire-form" noValidate>
        <div className="enquire-progress" role="progressbar" aria-valuemin={1} aria-valuemax={4} aria-valuenow={step} aria-label="Quote progress">
          <ol>
            {FLOW_STEPS.map((item) => (
              <li
                key={item.id}
                className={item.id < step ? "is-done" : item.id === step ? "is-current" : ""}
              >
                <span className="enquire-step-index" aria-hidden="true">
                  {item.id < step ? "✓" : item.id}
                </span>
                <span>{item.title}</span>
              </li>
            ))}
          </ol>
          <div className="enquire-progress-bar">
            <span style={{ width: `${step * 25}%` }} />
          </div>
          <p className="enquire-progress-now">
            Step {step} of 4 · {FLOW_STEPS[step - 1].title}
          </p>
        </div>

        {step === 2 && packages.length > 0 ? (
          <ChoiceCards
            legend="Popular packages"
            name="package"
            value={selectedPackage(packages, answers)}
            options={packages.map((item) => ({ label: item.label, value: item.id, detail: item.detail }))}
            onChange={applyPackage}
          />
        ) : null}

        {step < 4
          ? stepQuestions.map((question) => (
              <QuestionField
                key={question.key}
                question={question}
                answers={answers}
                photos={photos}
                error={fieldErrors[question.key]}
                onAnswer={setAnswer}
                onPhotos={setPhotos}
              />
            ))
          : null}

        {step === 1 && service === "house-shifting" ? (
          <>
            <SocietySelector
              key={`from-${String(answers.from_city ?? "")}`}
              legend="Pickup address"
              city={String(answers.from_city ?? "")}
              service={service}
              value={fromAddress}
              onChange={setFromAddress}
            />
            <SocietySelector
              key={`to-${String(answers.to_city ?? "")}`}
              legend="Drop address"
              city={String(answers.to_city ?? "")}
              service={service}
              value={toAddress}
              onChange={setToAddress}
            />
          </>
        ) : null}

        {step === 1 && service !== "house-shifting" ? (
          <SocietySelector
            key={String(answers.area ?? "")}
            legend={service === "office-cleaning" ? "Office building or society" : service === "catering" ? "Venue" : "Society or house"}
            city={String(answers.area ?? "")}
            service={service}
            value={address}
            onChange={setAddress}
          />
        ) : null}

        {step === 4 ? (
          <div className="enquire-contact">
            {addressLines.length > 0 ? (
              <div className="enquire-address-summary">
                <strong>Address</strong>
                {addressLines.map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </div>
            ) : null}
            <label className="enquire-label">
              Name
              <input
                className="enquire-input"
                value={contact.name}
                onChange={(event) => setContact({ ...contact, name: event.target.value })}
                autoComplete="name"
              />
              {fieldErrors.name ? <span className="enquire-error">{fieldErrors.name}</span> : null}
            </label>
            <label className="enquire-label">
              Email
              <input
                className="enquire-input"
                type="email"
                inputMode="email"
                value={contact.email}
                onChange={(event) => setContact({ ...contact, email: event.target.value })}
                autoComplete="email"
              />
              {fieldErrors.email ? <span className="enquire-error">{fieldErrors.email}</span> : null}
            </label>
            <label className="enquire-label">
              Mobile
              <input
                className="enquire-input"
                type="tel"
                inputMode="numeric"
                value={contact.mobile}
                onChange={(event) => setContact({ ...contact, mobile: event.target.value })}
                autoComplete="tel"
              />
              {fieldErrors.mobile ? <span className="enquire-error">{fieldErrors.mobile}</span> : null}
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
            <label className="enquire-check">
              <input
                type="checkbox"
                checked={contact.consent}
                onChange={(event) => setContact({ ...contact, consent: event.target.checked })}
              />
              <span>
                I agree that {siteConfig.brandName} may contact me about this enquiry. See the{" "}
                <a className="font-semibold underline" href="/privacy-policy">
                  privacy policy
                </a>
                .
              </span>
            </label>
            {fieldErrors.consent ? <p className="enquire-error">{fieldErrors.consent}</p> : null}
            <details className="enquire-optional">
              <summary>Photos and notes, optional</summary>
              {tuckedQuestions.map((question) => (
                <QuestionField
                  key={question.key}
                  question={question}
                  answers={answers}
                  photos={photos}
                  onAnswer={setAnswer}
                  onPhotos={setPhotos}
                />
              ))}
            </details>
          </div>
        ) : null}

        {error ? (
          <p className="enquire-error" role="alert">
            {error}
          </p>
        ) : null}

        <p className="enquire-help">
          Need help?{" "}
          <a className="font-semibold underline" href={whatsappHref(services.find((item) => item.slug === service)?.name)}>
            WhatsApp us
          </a>
          {" · "}
          <Link className="font-semibold underline" href="/enquire">
            Change service
          </Link>
        </p>

        <div className="enquire-actions">
          {step > 1 ? (
            <button type="button" className="enquire-back" onClick={() => setStep((current) => Math.max(1, current - 1) as FlowStepId)}>
              Back
            </button>
          ) : null}
          {step === 4 ? (
            <button type="submit" disabled={pending} className="enquire-primary">
              {pending ? "Sending..." : "Send request"}
            </button>
          ) : (
            <button type="button" className="enquire-primary" onClick={goNext}>
              Continue
            </button>
          )}
        </div>
      </form>

      <EstimatePanel
        estimate={estimate}
        loading={estimateLoading}
        error={estimateError}
        expanded={estimateOpen}
        onToggle={() => setEstimateOpen((value) => !value)}
        onRemove={removeLine}
        addressLines={addressLines}
      />
    </div>
  );
}

function defaultsFor(questions: Question[]) {
  const defaults: Answers = {};
  questions.forEach((question) => {
    const value = defaultNumberValue(question);
    if (value) {
      defaults[question.key] = value;
    }
  });
  return defaults;
}

function readDraft(service: string): SavedDraft | null {
  try {
    const raw = window.localStorage.getItem(storageKey(service));
    return raw ? (JSON.parse(raw) as SavedDraft) : null;
  } catch {
    return null;
  }
}

function selectedPackage(
  packages: { id: string; answers: Answers }[],
  answers: Answers,
) {
  const match = packages.find((preset) =>
    Object.entries(preset.answers).every(([key, value]) => {
      const current = answers[key];
      if (Array.isArray(value) || Array.isArray(current)) {
        return JSON.stringify(current ?? []) === JSON.stringify(value);
      }
      return String(current ?? "") === String(value);
    }),
  );
  return match?.id ?? "";
}
