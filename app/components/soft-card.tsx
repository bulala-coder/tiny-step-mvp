import type { HTMLAttributes, ReactNode } from "react";

type SoftCardProps = {
  children: ReactNode;
  className?: string;
} & HTMLAttributes<HTMLElement>;

export function SoftCard({ children, className = "", ...props }: SoftCardProps) {
  const shadowClass = className.includes("shadow-")
    ? ""
    : "shadow-[0_18px_55px_rgba(47,62,53,0.12)]";

  return (
    <section
      className={[
        "rounded-[2rem] bg-white",
        shadowClass,
        className,
      ].join(" ")}
      {...props}
    >
      {children}
    </section>
  );
}
