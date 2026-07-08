import type { ReactNode } from "react";

type PageShellProps = {
  children: ReactNode;
  className?: string;
  contentClassName?: string;
};

export function PageShell({
  children,
  className = "",
  contentClassName = "",
}: PageShellProps) {
  const gapClass = contentClassName.includes("gap-") ? "" : "gap-5";

  return (
    <main
      className={[
        "min-h-dvh bg-[#F8F5EF] px-5 pb-28 pt-10 text-[#2F3E35]",
        className,
      ].join(" ")}
    >
      <div
        className={[
          "mx-auto flex w-full max-w-md flex-col",
          gapClass,
          contentClassName,
        ].join(" ")}
      >
        {children}
      </div>
    </main>
  );
}
