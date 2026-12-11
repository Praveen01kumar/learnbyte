export interface PageFaqItem {
  question: string;
  answer: string;
}

export interface PageSeoOverride {
  /** Router path (no query/hash) this override belongs to, e.g. /javascript/v1/objects/basics-objects */
  path: string;
  title?: string;
  description?: string;
  keywords?: string[];
  headline?: string;
  level?: string;
  readTimeMinutes?: number;
  faq?: PageFaqItem[];
}
