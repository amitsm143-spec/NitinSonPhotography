export const siteNav = [
  { label: "Home", href: "/" },
  { label: "Galleries", href: "/galleries" },
  { label: "Video", href: "/video" },
  { label: "Bio", href: "/bio" },
  { label: "Behind the Scenes", href: "/behind-the-scenes" },
  { label: "Contact", href: "/contact" },
];

export const adminNav = [
  { label: "Overview", href: "/admin", icon: "LayoutDashboard" },
  { label: "Photographs", href: "/admin/photos", icon: "Images" },
  { label: "Galleries", href: "/admin/categories", icon: "FolderOpen" },
  { label: "Gallery Categories", href: "/admin/gallery-categories", icon: "FolderTree" },
  { label: "Video", href: "/admin/videos", icon: "Film" },
  { label: "Behind the Scenes", href: "/admin/bts", icon: "NotebookPen" },
  { label: "Bio", href: "/admin/bio", icon: "UserRound" },
  { label: "Inquiries", href: "/admin/inquiries", icon: "Mail" },
  { label: "Auto-replies", href: "/admin/auto-replies", icon: "Reply" },
  { label: "Settings", href: "/admin/settings", icon: "Settings" },
] as const;
