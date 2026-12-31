export interface ImageAsset {
  id: string;
  url: string;
  thumbUrl: string;
  displayUrl: string;
  fullUrl: string;
  avifUrl: string;
  socialUrl: string;
  width: number;
  height: number;
  aspect: number;
  blurDataURL: string;
  dominantColor: string;
  alt: string;
  credit: string;
  exif: Record<string, string | undefined>;
  isPlaceholder?: boolean;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  editorialDescription: string;
  order: number;
  active: boolean;
  seoTitle: string;
  seoDescription: string;
  isPlaceholder?: boolean;
  cover: ImageAsset | null;
  group: { id: string; name: string; slug: string } | null;
  photoCount: number;
}

export interface GalleryGroup {
  id: string;
  name: string;
  slug: string;
  description: string;
  order: number;
  active: boolean;
  galleryCount: number;
}

export interface PhotoCategory {
  id: string;
  name: string;
  slug: string;
}

export interface CameraMeta {
  make?: string;
  model?: string;
  lens?: string;
  iso?: string;
  shutter?: string;
  aperture?: string;
  focalLength?: string;
}

export interface PrintEdition {
  available: boolean;
  editionSize?: number;
  price?: number;
  currency?: string;
  paper?: string;
  notes?: string;
}

export interface Photo {
  id: string;
  title: string;
  slug: string;
  caption: string;
  story: string;
  location: string;
  year: number | null;
  publishedMedium: string;
  publication: string;
  credits: string;
  camera: CameraMeta;
  takenAt: string | null;
  printEdition: PrintEdition;
  tags: string[];
  isFeatured: boolean;
  status: "draft" | "processing" | "published";
  order: number;
  isPlaceholder?: boolean;
  createdAt?: string;
  updatedAt?: string;
  category: PhotoCategory | null;
  image: ImageAsset | null;
  related?: Photo[];
}

export interface Paginated<T> {
  items: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    pages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export interface Video {
  id: string;
  title: string;
  slug: string;
  category: string;
  provider: "youtube" | "vimeo" | "upload";
  url: string;
  filePath: string;
  description: string;
  duration: string;
  order: number;
  published: boolean;
  isPlaceholder?: boolean;
  poster: ImageAsset | null;
  createdAt?: string;
}

export interface BtsPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content?: string;
  gallery: string[];
  tags: string[];
  publishedAt: string;
  published: boolean;
  isPlaceholder?: boolean;
  readingTime: number;
  cover: ImageAsset | null;
  createdAt?: string;
}

export interface BioCause {
  title: string;
  description: string;
}

export interface BioTimelineItem {
  period: string;
  title: string;
  description: string;
}

export interface BioExhibition {
  year: number;
  title: string;
  venue: string;
  location: string;
}

export interface BioPress {
  year: number;
  outlet: string;
  title: string;
}

export interface BioAward {
  year: number;
  title: string;
  organisation: string;
}

export interface BioPublication {
  year: number;
  title: string;
  publisher: string;
}

export interface Bio {
  headline: string;
  intro: string;
  narrative: string;
  quote: string;
  approach: string;
  socialCauses: BioCause[];
  timeline: BioTimelineItem[];
  exhibitions: BioExhibition[];
  press: BioPress[];
  awards: BioAward[];
  publishedWorks: BioPublication[];
  isPlaceholder?: boolean;
  portrait: ImageAsset | null;
  updatedAt?: string;
}

export interface SliderSlide {
  id: string;
  caption: string;
  image: ImageAsset;
}

export interface PublicSettings {
  studioName: string;
  tagline: string;
  contactEmail: string;
  phone: string;
  whatsapp: string;
  whatsappEnabled: boolean;
  city: string;
  imageProtection: boolean;
  logo: ImageAsset | null;
  logoAlt: string;
  slider: SliderSlide[];
  socials: {
    instagram?: string;
    linkedin?: string;
    x?: string;
    facebook?: string;
    youtube?: string;
  };
  seoTitle: string;
  seoDescription: string;
  ogImage: string;
}

export interface Inquiry {
  id: string;
  name: string;
  organization: string;
  email: string;
  phone: string;
  type: string;
  timeline: string;
  message: string;
  status: "new" | "in_discussion" | "confirmed" | "archived";
  adminNotes: string;
  source: string;
  photoSlug: string;
  autoReplyStatus: string;
  createdAt: string;
  updatedAt: string;
}

export interface AutoReply {
  _id?: string;
  id?: string;
  name: string;
  inquiryType: string;
  subject: string;
  bodyHtml: string;
  active: boolean;
}

export interface AdminSettings extends PublicSettings {
  envSmtpAvailable: boolean;
  updatedAt?: string;
  smtp: {
    host: string;
    port: number;
    secure: boolean;
    user: string;
    fromEmail: string;
    fromName: string;
    passwordSet: boolean;
  };
}

export interface MediaAsset {
  id: string;
  url: string;
  thumbUrl: string;
  variants: {
    thumb?: string;
    display?: string;
    full?: string;
    social?: string;
    avif?: string;
  };
  width: number;
  height: number;
  aspect: number;
  blurDataURL: string;
  alt: string;
  kind: string;
  bytes: number;
  createdAt?: string;
}

export interface AdminStats {
  counts: {
    categories: number;
    activeCategories: number;
    photos: number;
    publishedPhotos: number;
    featuredPhotos: number;
    placeholderPhotos: number;
    videos: number;
    bts: number;
    inquiries: number;
    newInquiries: number;
    storageBytes: number;
  };
  recentInquiries: {
    id: string;
    name: string;
    email: string;
    type: string;
    status: string;
    createdAt: string;
  }[];
  recentPhotos: {
    id: string;
    title: string;
    slug: string;
    status: string;
    category: { name: string; slug: string } | null;
    thumb: string;
  }[];
}

export const INQUIRY_TYPES = [
  "Exhibition Curation",
  "Editorial / Press Assignment",
  "Fine Art Print Purchase",
  "Speaking / Lecture",
  "Other",
] as const;

export const INQUIRY_STATUSES = [
  { value: "new", label: "New" },
  { value: "in_discussion", label: "In discussion" },
  { value: "confirmed", label: "Confirmed" },
  { value: "archived", label: "Archived" },
] as const;
