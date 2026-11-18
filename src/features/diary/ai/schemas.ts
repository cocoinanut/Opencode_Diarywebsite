export const timelineSchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    title: { type: "string" },
    summary: { type: "string" },
    items: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          date: { type: "string" },
          title: { type: "string" },
          description: { type: "string" },
          confidence: { type: "string", enum: ["low", "medium", "high"] },
        },
        required: ["date", "title", "description", "confidence"],
      },
    },
  },
  required: ["title", "summary", "items"],
} as const;

export const wishlistPlanSchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    title: { type: "string" },
    overview: { type: "string" },
    plans: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          wish: { type: "string" },
          nextStep: { type: "string" },
          effort: { type: "string" },
          budget: { type: "string" },
          timing: { type: "string" },
        },
        required: ["wish", "nextStep", "effort", "budget", "timing"],
      },
    },
  },
  required: ["title", "overview", "plans"],
} as const;

export const conflictReviewSchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    title: { type: "string" },
    gentleSummary: { type: "string" },
    facts: { type: "array", items: { type: "string" } },
    possibleNeeds: { type: "array", items: { type: "string" } },
    repairActions: { type: "array", items: { type: "string" } },
    nextConversation: { type: "array", items: { type: "string" } },
  },
  required: [
    "title",
    "gentleSummary",
    "facts",
    "possibleNeeds",
    "repairActions",
    "nextConversation",
  ],
} as const;

export interface TimelineResult {
  title: string;
  summary: string;
  items: Array<{
    date: string;
    title: string;
    description: string;
    confidence: "low" | "medium" | "high";
  }>;
}

export interface WishlistPlanResult {
  title: string;
  overview: string;
  plans: Array<{
    wish: string;
    nextStep: string;
    effort: string;
    budget: string;
    timing: string;
  }>;
}

export interface ConflictReviewResult {
  title: string;
  gentleSummary: string;
  facts: string[];
  possibleNeeds: string[];
  repairActions: string[];
  nextConversation: string[];
}
