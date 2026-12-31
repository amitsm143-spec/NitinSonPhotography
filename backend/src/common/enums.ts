export enum UserRole {
  Admin = "admin",
  Editor = "editor",
}

export enum PhotoStatus {
  Draft = "draft",
  Processing = "processing",
  Published = "published",
}

export enum InquiryStatus {
  New = "new",
  InDiscussion = "in_discussion",
  Confirmed = "confirmed",
  Archived = "archived",
}

export const INQUIRY_TYPES = [
  "Exhibition Curation",
  "Editorial / Press Assignment",
  "Fine Art Print Purchase",
  "Speaking / Lecture",
  "Other",
] as const;

export type InquiryType = (typeof INQUIRY_TYPES)[number];

export enum VideoProvider {
  YouTube = "youtube",
  Vimeo = "vimeo",
  Upload = "upload",
}

export const PUBLISHED_MEDIUMS = [
  "Newspaper",
  "Exhibition",
  "Magazine",
  "Online",
  "Social Media",
  "Archive",
] as const;

export const SOCIAL_KEYS = ["instagram", "linkedin", "x", "facebook", "youtube"] as const;
