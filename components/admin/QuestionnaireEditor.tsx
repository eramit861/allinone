"use client";

import { FormEvent, useState } from "react";

type Option = { label: string; value: string };
type Question = {
  id: number;
  key: string;
  label: string;
  type: string;
  step: number;
  step_title: string;
  is_required: boolean;
  help_text?: string | null;
  options: Option[];
};

export function QuestionnaireEditor({
  questionnaireId,
  serviceName,
  initialQuestions,
}: {
  questionnaireId: number;
  serviceName: string;
  initialQuestions: Question[];
}) {
  const [questions, setQuestions] = useState(initialQuestions);
  const [message, setMessage] = useState("");

  async function save(event: FormEvent<HTMLFormElement>, question: Question) {
    event.preventDefault();
    setMessage("");
    const form = new FormData(event.currentTarget);
    const options = String(form.get("options") ?? "")
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [label, value] = line.split("|").map((part) => part.trim());
        return { label, value: value || label };
      });

    const response = await fetch(`/api/admin/questions/${question.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        label: form.get("label"),
        help_text: form.get("help_text"),
        is_required: form.get("is_required") === "on",
        step: Number(form.get("step")),
        step_title: form.get("step_title"),
        options,
      }),
    });
    const data = await response.json();
    if (!response.ok) {
      setMessage(data.message ?? "The question could not be saved.");
      return;
    }
    setQuestions((current) =>
      current.map((item) => (item.id === question.id ? { ...item, ...data.question } : item)),
    );
    setMessage("Question saved.");
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8">
      <div>
        <p className="text-sm text-muted">Questionnaire {questionnaireId}</p>
        <h1 className="text-3xl font-bold">{serviceName}</h1>
      </div>
      {message ? <p className="text-sm font-semibold text-teal">{message}</p> : null}
      {questions.map((question) => (
        <form
          key={question.id}
          onSubmit={(event) => save(event, question)}
          className="space-y-3 rounded-2xl border border-line bg-white p-4"
        >
          <p className="text-sm text-muted">
            {question.key} · {question.type}
          </p>
          <label className="block text-sm font-semibold">
            Label
            <input
              name="label"
              defaultValue={question.label}
              className="mt-1 w-full rounded-xl border border-line px-3 py-3"
            />
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-sm font-semibold">
              Step
              <input
                name="step"
                type="number"
                defaultValue={question.step}
                className="mt-1 w-full rounded-xl border border-line px-3 py-3"
              />
            </label>
            <label className="block text-sm font-semibold">
              Step title
              <input
                name="step_title"
                defaultValue={question.step_title}
                className="mt-1 w-full rounded-xl border border-line px-3 py-3"
              />
            </label>
          </div>
          <label className="block text-sm font-semibold">
            Help text
            <input
              name="help_text"
              defaultValue={question.help_text ?? ""}
              className="mt-1 w-full rounded-xl border border-line px-3 py-3"
            />
          </label>
          <label className="flex items-center gap-3 text-sm font-semibold">
            <input name="is_required" type="checkbox" defaultChecked={question.is_required} />
            Required
          </label>
          {question.options.length > 0 || question.type === "select" || question.type === "multiselect" ? (
            <label className="block text-sm font-semibold">
              Options, one per line as Label|value
              <textarea
                name="options"
                defaultValue={question.options.map((option) => `${option.label}|${option.value}`).join("\n")}
                className="mt-1 min-h-28 w-full rounded-xl border border-line px-3 py-3"
              />
            </label>
          ) : (
            <input type="hidden" name="options" value="" />
          )}
          <button
            type="submit"
            className="inline-flex min-h-11 items-center rounded-xl bg-teal px-4 py-2 font-semibold text-white"
          >
            Save question
          </button>
        </form>
      ))}
    </div>
  );
}
