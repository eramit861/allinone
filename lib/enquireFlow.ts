export type Option = { label: string; value: string };
export type ShowIf = { key: string; equals?: string; contains?: string };
export type Question = {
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
export type Answers = Record<string, string | string[]>;
export type Estimate = {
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

export const FLOW_STEPS = [
  { id: 1, title: "Your place" },
  { id: 2, title: "Work needed" },
  { id: 3, title: "Schedule" },
  { id: 4, title: "Contact and estimate" },
] as const;

export type FlowStepId = (typeof FLOW_STEPS)[number]["id"];

const PLACE_KEYS = new Set([
  "area",
  "bhk",
  "bathrooms",
  "balconies",
  "area_sqft",
  "seats",
  "washrooms",
  "family_size",
  "vehicle_type",
  "vehicle_count",
  "from_city",
  "to_city",
  "guests",
  "cover_type",
]);

const SCHEDULE_KEYS = new Set([
  "frequency_type",
  "visits_per_week",
  "visits_per_day",
  "days_per_week",
  "materials_by",
  "preferred_date",
  "preferred_time",
  "timing",
  "staff_gender",
  "sunday_replacement",
]);

const CARD_KEYS = new Set([
  "bhk",
  "clean_type",
  "vehicle_type",
  "wash_type",
  "cover_type",
  "shift_count",
  "frequency_type",
  "materials_by",
  "serving",
  "visits_per_day",
  "timing",
  "cooking_type",
]);

const STEPPER_KEYS = new Set([
  "bathrooms",
  "balconies",
  "family_size",
  "vehicle_count",
  "guests",
  "from_floor",
  "to_floor",
  "visits_per_week",
  "days_per_week",
  "cooking_hours",
  "care_hours",
  "serving_hours",
  "live_counter_hours",
  "meals_per_day",
  "seats",
  "washrooms",
]);

export type PackagePreset = {
  id: string;
  label: string;
  detail: string;
  answers: Answers;
};

export const PACKAGE_PRESETS: Record<string, PackagePreset[]> = {
  "home-cleaning": [
    {
      id: "regular",
      label: "Regular clean",
      detail: "Dust, sweep, mop, kitchen and bathrooms",
      answers: { clean_type: "regular", fridge: "no", chimney: "no", sofa: "no", beds: "no" },
    },
    {
      id: "deep",
      label: "Deep clean",
      detail: "Fans, tracks, skirting, fridge and chimney",
      answers: { clean_type: "deep", fridge: "yes", chimney: "yes", sofa: "yes", beds: "no" },
    },
    {
      id: "empty",
      label: "Move-out",
      detail: "Empty home, move-in or move-out",
      answers: { clean_type: "empty", fridge: "yes", chimney: "yes", sofa: "no", beds: "no" },
    },
  ],
  "car-cleaning": [
    {
      id: "exterior",
      label: "Exterior",
      detail: "Body, glass and wheels",
      answers: { wash_type: "exterior" },
    },
    {
      id: "both",
      label: "Full clean",
      detail: "Exterior and interior",
      answers: { wash_type: "both" },
    },
    {
      id: "interior",
      label: "Interior",
      detail: "Seats, mats and dashboard",
      answers: { wash_type: "interior" },
    },
  ],
  "maid-service": [
    {
      id: "daily",
      label: "Daily tidy",
      detail: "Sweep, mop, utensils and dusting",
      answers: { duties: ["sweep", "mop", "utensils", "dust"] },
    },
    {
      id: "kitchen",
      label: "Kitchen help",
      detail: "Utensils, cooking and kitchen tidy",
      answers: { duties: ["utensils", "cooking", "dust"], cooking_type: "veg" },
    },
  ],
};

export const TIME_SLOTS = [
  { value: "09:00", label: "9:00 am" },
  { value: "11:00", label: "11:00 am" },
  { value: "13:00", label: "1:00 pm" },
  { value: "15:00", label: "3:00 pm" },
  { value: "17:00", label: "5:00 pm" },
];

export function flowStepFor(question: Question): FlowStepId {
  if (question.type === "photos" || question.type === "textarea" || question.key === "notes") {
    return 4;
  }
  if (SCHEDULE_KEYS.has(question.key) || question.type === "date" || question.type === "time") {
    return 3;
  }
  if (PLACE_KEYS.has(question.key)) {
    return 1;
  }
  return 2;
}

export function visible(question: Question, answers: Answers) {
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

export function questionsForStep(questions: Question[], step: FlowStepId, answers: Answers) {
  return questions.filter((question) => flowStepFor(question) === step && visible(question, answers));
}

export function controlKind(question: Question) {
  if (question.type === "multiselect") {
    return "chips" as const;
  }
  if (question.type === "photos") {
    return "photos" as const;
  }
  if (question.type === "textarea") {
    return "textarea" as const;
  }
  if (question.type === "date") {
    return "date" as const;
  }
  if (question.type === "time") {
    return "time" as const;
  }
  if (question.type === "number" && STEPPER_KEYS.has(question.key)) {
    return "stepper" as const;
  }
  if (question.type === "number") {
    return "number" as const;
  }
  if (question.type === "select") {
    if (question.key === "area" || question.key === "from_city" || question.key === "to_city") {
      return "chips" as const;
    }
    if (CARD_KEYS.has(question.key) || question.options.length > 3) {
      return "cards" as const;
    }
    return "chips" as const;
  }
  return "text" as const;
}

export function stepperBounds(key: string) {
  switch (key) {
    case "balconies":
    case "from_floor":
    case "to_floor":
      return { min: 0, max: 30 };
    case "guests":
      return { min: 10, max: 200 };
    case "days_per_week":
    case "visits_per_week":
      return { min: 1, max: 6 };
    case "seats":
      return { min: 1, max: 80 };
    case "bathrooms":
    case "washrooms":
    case "family_size":
    case "vehicle_count":
      return { min: 1, max: 12 };
    default:
      return { min: 1, max: 12 };
  }
}

export function defaultNumberValue(question: Question) {
  if (question.type !== "number") {
    return "";
  }
  if (!question.is_required || question.key.endsWith("_sqft")) {
    return "";
  }
  return String(stepperBounds(question.key).min);
}

export function upcomingOpenDays(count = 10) {
  const days: { value: string; weekday: string; day: string }[] = [];
  const cursor = new Date();
  cursor.setHours(12, 0, 0, 0);

  while (days.length < count) {
    if (cursor.getDay() !== 0) {
      const value = [
        cursor.getFullYear(),
        String(cursor.getMonth() + 1).padStart(2, "0"),
        String(cursor.getDate()).padStart(2, "0"),
      ].join("-");
      days.push({
        value,
        weekday: cursor.toLocaleDateString("en-IN", { weekday: "short" }),
        day: String(cursor.getDate()),
      });
    }
    cursor.setDate(cursor.getDate() + 1);
  }

  return days;
}

export function rupees(paise?: number | null) {
  if (!paise) {
    return "";
  }
  return `₹${Math.round(paise / 100).toLocaleString("en-IN")}`;
}

export function formatMinutes(total: number) {
  const hours = Math.floor(total / 60);
  const minutes = Math.round(total % 60);
  if (hours <= 0) {
    return `${minutes} min`;
  }
  if (minutes === 0) {
    return `${hours} hr`;
  }
  return `${hours} hr ${minutes} min`;
}

export function storageKey(service: string) {
  return `sevrion-enquire-${service}`;
}

export function missingRequired(list: Question[], answers: Answers) {
  return list.find((question) => {
    if (!question.is_required || question.type === "photos") {
      return false;
    }
    const value = answers[question.key];
    return value === undefined || value === "" || (Array.isArray(value) && value.length === 0);
  });
}

export function canPreview(answers: Answers) {
  return Boolean(answers.area);
}
