import type {
  Bio,
  BtsPost,
  Category,
  GalleryGroup,
  PublicSettings,
  Photo,
  Paginated,
  Video,
} from "./types";

const API_ORIGIN = process.env.API_INTERNAL_URL ?? "http://127.0.0.1:4000";

interface GetOptions {
  tags?: string[];
  revalidate?: number | false;
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export async function apiGet<T>(path: string, options: GetOptions = {}): Promise<T> {
  const response = await fetch(`${API_ORIGIN}/api${path}`, {
    headers: { Accept: "application/json" },
    next: {
      revalidate: options.revalidate ?? 300,
      tags: options.tags,
    },
  });
  if (!response.ok) {
    const text = await response.text().catch(() => "");
    throw new ApiError(
      `API ${response.status} for ${path}${text ? `: ${text.slice(0, 200)}` : ""}`,
      response.status,
    );
  }
  const json = await response.json();
  return (json?.data ?? json) as T;
}

export async function apiGetSafe<T>(path: string, fallback: T, options: GetOptions = {}): Promise<T> {
  try {
    return await apiGet<T>(path, options);
  } catch (error) {
    console.warn(`[api] ${(error as Error).message}`);
    return fallback;
  }
}

export async function getCategories() {
  return apiGetSafe<Category[]>("/categories", [], {
    tags: ["categories"],
    revalidate: 300,
  });
}

export async function getPublicSettings() {
  return apiGetSafe<PublicSettings>("/settings/public", fallbackSettings, {
    tags: ["settings"],
    revalidate: 300,
  });
}

export async function getGalleryGroups() {
  return apiGetSafe<GalleryGroup[]>("/gallery-categories", [], {
    tags: ["gallery-categories", "categories"],
    revalidate: 300,
  });
}

export async function getPhotos(params: {
  category?: string;
  featured?: boolean;
  year?: number;
  page?: number;
  limit?: number;
  sort?: string;
} = {}) {
  const search = new URLSearchParams();
  if (params.category) search.set("category", params.category);
  if (params.featured) search.set("featured", "true");
  if (params.year) search.set("year", String(params.year));
  if (params.page) search.set("page", String(params.page));
  if (params.limit) search.set("limit", String(params.limit));
  if (params.sort) search.set("sort", params.sort);
  const query = search.toString();
  return apiGetSafe<Paginated<Photo>>(`/photos${query ? `?${query}` : ""}`, emptyPage, {
    tags: ["photos", params.category ? `category:${params.category}` : "photos"].filter(Boolean),
    revalidate: 300,
  });
}

export async function getPhoto(categorySlug: string, slug: string) {
  return apiGetSafe<Photo | null>(`/photos/${categorySlug}/${slug}`, null, {
    tags: ["photos", `photo:${slug}`],
    revalidate: 300,
  });
}

export async function getCategory(slug: string) {
  return apiGetSafe<Category | null>(`/categories/${slug}`, null, {
    tags: ["categories", `category:${slug}`],
    revalidate: 300,
  });
}

export async function getVideos() {
  return apiGetSafe<Video[]>("/videos", [], { tags: ["videos"], revalidate: 300 });
}

export async function getBtsPosts() {
  return apiGetSafe<BtsPost[]>("/bts", [], { tags: ["bts"], revalidate: 300 });
}

export async function getBtsPost(slug: string) {
  return apiGetSafe<BtsPost | null>(`/bts/${slug}`, null, {
    tags: ["bts", `bts:${slug}`],
    revalidate: 300,
  });
}

export async function getBio() {
  return apiGetSafe<Bio>("/bio", fallbackBio, { tags: ["bio"], revalidate: 300 });
}

const emptyPage: Paginated<Photo> = {
  items: [],
  meta: { total: 0, page: 1, limit: 24, pages: 1, hasNext: false, hasPrev: false },
};

const fallbackSettings: PublicSettings = {
  studioName: "Nitin Sonawane Photography",
  tagline:
    "Photojournalism, documentary essays and the archive of Dr. Nitin Sonawane.",
  contactEmail: "hello@nitinsonawanephotography.com",
  phone: "",
  whatsapp: "",
  whatsappEnabled: false,
  city: "Pune, Maharashtra, India",
  imageProtection: true,
  logo: null,
  logoAlt: "",
  slider: [],
  socials: {},
  seoTitle: "Nitin Sonawane Photography",
  seoDescription:
    "Thirty-five years of photojournalism: social causes, documentary essays and the archive of Dr. Nitin Sonawane.",
  ogImage: "",
};

const fallbackBio: Bio = {
  headline: "Thirty-five years of looking closely.",
  intro: "",
  narrative: "",
  quote: "",
  approach: "",
  socialCauses: [],
  timeline: [],
  exhibitions: [],
  press: [],
  awards: [],
  publishedWorks: [],
  portrait: null,
};

/* ------------------------------------------------------------------ */
/* Browser-side admin client                                           */
/* ------------------------------------------------------------------ */

async function parseError(response: Response): Promise<string> {
  try {
    const body = await response.json();
    if (Array.isArray(body?.message)) return body.message.join(", ");
    return body?.message || `Request failed (${response.status})`;
  } catch {
    return `Request failed (${response.status})`;
  }
}

export async function apiFetch<T>(
  path: string,
  init: RequestInit = {},
  retry = true,
): Promise<T> {
  const isForm = init.body instanceof FormData;
  const response = await fetch(`/api${path}`, {
    ...init,
    credentials: "include",
    headers: {
      ...(isForm ? {} : { "Content-Type": "application/json" }),
      ...(init.headers ?? {}),
    },
  });

  if (response.status === 401 && retry) {
    const refreshed = await fetch("/api/auth/refresh", {
      method: "POST",
      credentials: "include",
    });
    if (refreshed.ok) return apiFetch<T>(path, init, false);
    if (typeof window !== "undefined" && window.location.pathname.startsWith("/admin")) {
      window.location.assign("/admin/login");
    }
  }

  if (!response.ok) throw new ApiError(await parseError(response), response.status);
  if (response.status === 204) return undefined as T;
  const json = await response.json().catch(() => null);
  return (json?.data ?? json) as T;
}

export async function apiUpload<T>(path: string, formData: FormData): Promise<T> {
  return apiFetch<T>(path, { method: "POST", body: formData });
}
