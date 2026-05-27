import type { BadgeTone } from "@/lib/domain/status";

type BadgeProps = Readonly<{
  children: React.ReactNode;
  tone?: BadgeTone;
  className?: string;
}>;

const toneClassByName: Record<BadgeTone, string> = {
  new: "badge-new",
  ok: "badge-ok",
  warn: "badge-warn",
  danger: "badge-danger",
  archive: "badge-archive"
};

export function Badge({
  children,
  tone = "archive",
  className = ""
}: BadgeProps): JSX.Element {
  return (
    <span className={`badge ${toneClassByName[tone]} ${className}`.trim()}>
      {children}
    </span>
  );
}
