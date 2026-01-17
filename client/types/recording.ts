export type MeetingType = "strategy" | "ops" | "product" | "retro" | "general";

export type SummaryType = "executive" | "action" | "problem" | "timeline";

export type FrameworkType = "mindmap" | "fishbone" | "actionmap";

export interface Recording {
  id: string;
  title: string;
  duration: number;
  createdAt: string;
  meetingType: MeetingType;
  audioUri?: string;
  transcript?: string;
  summaries?: Summary[];
  frameworks?: Framework[];
  isProcessing?: boolean;
  processingProgress?: number;
}

export interface Summary {
  id: string;
  type: SummaryType;
  bullets: SummaryBullet[];
  length: "short" | "standard" | "detailed";
}

export interface SummaryBullet {
  id: string;
  text: string;
  timestamp?: number;
}

export interface Framework {
  id: string;
  type: FrameworkType;
  nodes: FrameworkNode[];
}

export interface FrameworkNode {
  id: string;
  text: string;
  parentId?: string;
  category?: string;
  priority?: "high" | "medium" | "low";
  owner?: string;
}

export const MEETING_TYPES: { value: MeetingType; label: string }[] = [
  { value: "strategy", label: "Strategy" },
  { value: "ops", label: "Operations" },
  { value: "product", label: "Product" },
  { value: "retro", label: "Retrospective" },
  { value: "general", label: "General" },
];

export const SUMMARY_TYPES: { value: SummaryType; label: string; description: string }[] = [
  { value: "executive", label: "Executive", description: "5-7 key outcomes and decisions" },
  { value: "action", label: "Action-Oriented", description: "Tasks, owners, and deadlines" },
  { value: "problem", label: "Problem-Focused", description: "Issues, causes, and blockers" },
  { value: "timeline", label: "Timeline", description: "Chronological flow of topics" },
];

export const FRAMEWORK_TYPES: { value: FrameworkType; label: string; description: string; image: any }[] = [
  {
    value: "mindmap",
    label: "Mind Map",
    description: "Central theme with branching ideas",
    image: require("../../assets/images/illustrations/framework-mindmap.png"),
  },
  {
    value: "fishbone",
    label: "Fishbone",
    description: "Problem with categorized causes",
    image: require("../../assets/images/illustrations/framework-fishbone.png"),
  },
  {
    value: "actionmap",
    label: "Action Map",
    description: "Tasks with dependencies and priority",
    image: require("../../assets/images/illustrations/framework-actionmap.png"),
  },
];
