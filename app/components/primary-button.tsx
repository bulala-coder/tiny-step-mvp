import type { ButtonHTMLAttributes, ReactNode } from "react";

type PrimaryButtonProps = {
  children: ReactNode;
  className?: string;
} & ButtonHTMLAttributes<HTMLButtonElement>;

export function PrimaryButton({
  children,
  className = "",
  type = "button",
  ...props
}: PrimaryButtonProps) {
  return (
    <button
      className={[
        "min-h-12 rounded-full bg-[#8FB996] px-5 text-base font-semibold text-white shadow-[0_10px_24px_rgba(143,185,150,0.38)] transition hover:bg-[#82AD8A] disabled:opacity-60",
        className,
      ].join(" ")}
      type={type}
      {...props}
    >
      {children}
    </button>
  );
}
