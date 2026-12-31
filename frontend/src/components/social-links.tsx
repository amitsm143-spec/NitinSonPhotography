import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

type SocialKey = "instagram" | "linkedin" | "x" | "facebook" | "youtube";

const labels: Record<SocialKey, string> = {
  instagram: "Instagram",
  linkedin: "LinkedIn",
  x: "X",
  facebook: "Facebook",
  youtube: "YouTube",
};

const order: SocialKey[] = ["instagram", "linkedin", "x", "facebook", "youtube"];

function Svg(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    />
  );
}

function InstagramIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Svg {...props}>
      <rect x="2.5" y="2.5" width="19" height="19" rx="5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </Svg>
  );
}

function LinkedinIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Svg {...props}>
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6Z" />
      <rect x="2" y="9" width="4" height="12" />
      <circle cx="4" cy="4" r="2" />
    </Svg>
  );
}

function XIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117l11.966 15.644Z" />
    </svg>
  );
}

function FacebookIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Svg {...props}>
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3Z" />
    </Svg>
  );
}

function YoutubeIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Svg {...props}>
      <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33Z" />
      <path d="m9.75 15.02 5.75-3.27-5.75-3.27v6.54Z" fill="currentColor" stroke="none" />
    </Svg>
  );
}

const icons: Record<SocialKey, (props: SVGProps<SVGSVGElement>) => React.JSX.Element> = {
  instagram: InstagramIcon,
  linkedin: LinkedinIcon,
  x: XIcon,
  facebook: FacebookIcon,
  youtube: YoutubeIcon,
};

export type Socials = Partial<Record<SocialKey, string>>;

export function socialItems(socials?: Socials | null) {
  if (!socials) return [];
  return order
    .filter((key) => Boolean(socials[key]))
    .map((key) => ({
      key,
      label: labels[key],
      href: socials[key] as string,
      Icon: icons[key],
    }));
}

export function SocialIconLinks({
  socials,
  className,
  iconClassName,
}: {
  socials?: Socials | null;
  className?: string;
  iconClassName?: string;
}) {
  const items = socialItems(socials);
  if (!items.length) return null;
  return (
    <div className={cn("flex items-center gap-4", className)}>
      {items.map(({ key, label, href, Icon }) => (
        <a
          key={key}
          href={href}
          target="_blank"
          rel="noreferrer noopener"
          aria-label={label}
          title={label}
          className="text-muted transition-colors hover:text-bronze-deep"
        >
          <Icon className={cn("h-[18px] w-[18px]", iconClassName)} />
        </a>
      ))}
    </div>
  );
}

export function SocialButtons({
  socials,
  className,
}: {
  socials?: Socials | null;
  className?: string;
}) {
  const items = socialItems(socials);
  if (!items.length) return null;
  return (
    <div className={cn("flex flex-wrap items-center gap-3", className)}>
      {items.map(({ key, label, href, Icon }) => (
        <a
          key={key}
          href={href}
          target="_blank"
          rel="noreferrer noopener"
          className="flex items-center gap-2 border border-ink/15 px-3 py-2 text-[0.65rem] uppercase tracking-[0.2em] text-ink transition-colors hover:border-bronze hover:text-bronze-deep"
        >
          <Icon className="h-3.5 w-3.5" /> {label}
        </a>
      ))}
    </div>
  );
}
