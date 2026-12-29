"use client";

import { ChoiceCards } from "@/components/enquire/ChoiceCards";
import { ChipGroup } from "@/components/enquire/ChipGroup";
import { DateStrip } from "@/components/enquire/DateStrip";
import { StepperField } from "@/components/enquire/StepperField";
import { TimeSlots } from "@/components/enquire/TimeSlots";
import { Answers, Question, controlKind, stepperBounds } from "@/lib/enquireFlow";

export function QuestionField({
  question,
  answers,
  photos,
  error,
  onAnswer,
  onPhotos,
}: {
  question: Question;
  answers: Answers;
  photos: FileList | null;
  error?: string;
  onAnswer: (key: string, value: string | string[]) => void;
  onPhotos: (files: FileList | null) => void;
}) {
  const kind = controlKind(question);
  const value = answers[question.key];
  const textValue = Array.isArray(value) ? "" : String(value ?? "");
  const listValue = Array.isArray(value) ? value : textValue ? [textValue] : [];

  if (kind === "cards") {
    return (
      <ChoiceCards
        legend={question.label}
        name={question.key}
        value={textValue}
        options={question.options}
        onChange={(next) => onAnswer(question.key, next)}
        error={error}
      />
    );
  }

  if (kind === "chips") {
    return (
      <ChipGroup
        legend={question.label}
        name={question.key}
        values={listValue}
        options={question.options}
        multiple={question.type === "multiselect"}
        onChange={(next) => onAnswer(question.key, question.type === "multiselect" ? next : next[0] ?? "")}
        error={error}
      />
    );
  }

  if (kind === "stepper") {
    const bounds = stepperBounds(question.key);
    return (
      <StepperField
        label={question.label}
        name={question.key}
        value={textValue}
        min={bounds.min}
        max={bounds.max}
        allowTyped={question.key === "guests" || question.key === "seats"}
        help={question.help_text}
        error={error}
        onChange={(next) => onAnswer(question.key, next)}
      />
    );
  }

  if (kind === "date") {
    return <DateStrip label={question.label} value={textValue} onChange={(next) => onAnswer(question.key, next)} error={error} />;
  }

  if (kind === "time") {
    return <TimeSlots label={question.label} value={textValue} onChange={(next) => onAnswer(question.key, next)} error={error} />;
  }

  if (kind === "photos") {
    return (
      <label className="enquire-label">
        {question.label}
        <input
          className="enquire-input"
          type="file"
          accept="image/*"
          multiple
          onChange={(event) => onPhotos(event.target.files)}
        />
        {photos && photos.length > 0 ? <span className="enquire-help">{photos.length} photo(s) selected</span> : null}
      </label>
    );
  }

  if (kind === "textarea") {
    return (
      <label className="enquire-label">
        {question.label}
        <textarea
          className="enquire-input enquire-textarea"
          value={textValue}
          onChange={(event) => onAnswer(question.key, event.target.value)}
        />
      </label>
    );
  }

  const isArea = question.key.endsWith("_sqft");

  return (
    <label className="enquire-label">
      {question.label}
      <span className={isArea ? "enquire-input-wrap" : undefined}>
        <input
          className="enquire-input"
          type={kind === "number" ? "number" : "text"}
          inputMode={kind === "number" ? "numeric" : undefined}
          value={textValue}
          placeholder={isArea ? "For example, 1200" : undefined}
          onChange={(event) => onAnswer(question.key, event.target.value)}
        />
      </span>
      {question.help_text ? <span className="enquire-help">{question.help_text}</span> : null}
      {error ? <span className="enquire-error">{error}</span> : null}
    </label>
  );
}
