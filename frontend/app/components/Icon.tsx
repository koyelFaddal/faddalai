type IconName =
  | "arrow-up"
  | "chat"
  | "chevron-down"
  | "close"
  | "construction"
  | "forum"
  | "hub"
  | "lightbulb"
  | "menu"
  | "public"
  | "school"
  | "science"
  | "share";

type IconProps = {
  name: IconName;
  className?: string;
};

const paths: Record<IconName, React.ReactNode> = {
  "arrow-up": (
    <>
      <path d="M12 19V5" />
      <path d="m5 12 7-7 7 7" />
    </>
  ),
  "chevron-down": <path d="m6 9 6 6 6-6" />,
  close: (
    <>
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </>
  ),
  chat: (
    <>
      <path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v8Z" />
      <path d="M8 9h8" />
      <path d="M8 13h5" />
    </>
  ),
  construction: (
    <>
      <path d="m14.7 6.3 3 3" />
      <path d="M4 20 16.5 7.5a2.1 2.1 0 0 0-3-3L1 17v3h3Z" />
      <path d="m13 19 6-6" />
      <path d="m16 16 3 3" />
    </>
  ),
  forum: (
    <>
      <path d="M21 12a4 4 0 0 1-4 4H9l-5 3V7a4 4 0 0 1 4-4h9a4 4 0 0 1 4 4v5Z" />
      <path d="M7 8h10" />
      <path d="M7 12h6" />
    </>
  ),
  hub: (
    <>
      <circle cx="12" cy="12" r="3" />
      <circle cx="5" cy="5" r="2" />
      <circle cx="19" cy="5" r="2" />
      <circle cx="5" cy="19" r="2" />
      <circle cx="19" cy="19" r="2" />
      <path d="m7 7 3 3" />
      <path d="m17 7-3 3" />
      <path d="m7 17 3-3" />
      <path d="m17 17-3-3" />
    </>
  ),
  lightbulb: (
    <>
      <path d="M9 18h6" />
      <path d="M10 22h4" />
      <path d="M8.5 14.5A6 6 0 1 1 15.5 14.5c-.9.7-1.5 1.8-1.5 3.5h-4c0-1.7-.6-2.8-1.5-3.5Z" />
    </>
  ),
  menu: (
    <>
      <path d="M4 6h16" />
      <path d="M4 12h16" />
      <path d="M4 18h16" />
    </>
  ),
  public: (
    <>
      <circle cx="12" cy="12" r="10" />
      <path d="M2 12h20" />
      <path d="M12 2a15 15 0 0 1 0 20" />
      <path d="M12 2a15 15 0 0 0 0 20" />
    </>
  ),
  school: (
    <>
      <path d="m22 10-10-5-10 5 10 5 10-5Z" />
      <path d="M6 12v5c3.5 2 8.5 2 12 0v-5" />
      <path d="M22 10v6" />
    </>
  ),
  science: (
    <>
      <path d="M10 2h4" />
      <path d="M11 2v6.5L5.6 18.3A2.5 2.5 0 0 0 7.8 22h8.4a2.5 2.5 0 0 0 2.2-3.7L13 8.5V2" />
      <path d="M8 16h8" />
    </>
  ),
  share: (
    <>
      <circle cx="18" cy="5" r="3" />
      <circle cx="6" cy="12" r="3" />
      <circle cx="18" cy="19" r="3" />
      <path d="m8.6 10.5 6.8-4" />
      <path d="m8.6 13.5 6.8 4" />
    </>
  ),
};

export default function Icon({ name, className = "" }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      className={`inline-block shrink-0 ${className}`}
      fill="none"
      height="1em"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      viewBox="0 0 24 24"
      width="1em"
    >
      {paths[name]}
    </svg>
  );
}
