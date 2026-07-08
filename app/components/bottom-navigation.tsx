import Link from "next/link";

type BottomNavigationProps = {
  activeItem: "home" | "habits" | "coach" | "growth";
};

const navItems = [
  { id: "home", label: "首頁", href: "/" },
  { id: "habits", label: "習慣", href: "/habits" },
  { id: "coach", label: "教練", href: "/coach" },
  { id: "growth", label: "成長", href: "/growth" },
] as const;

export function BottomNavigation({ activeItem }: BottomNavigationProps) {
  return (
    <nav
      aria-label="主要導覽"
      className="fixed inset-x-0 bottom-0 border-t border-[#E5DED2] bg-[#F8F5EF]/95 px-5 py-3 backdrop-blur"
    >
      <div className="mx-auto grid max-w-md grid-cols-4 gap-2">
        {navItems.map((item) => {
          const isActive = item.id === activeItem;

          return (
            <Link
              aria-current={isActive ? "page" : undefined}
              className={[
                "rounded-full px-2 py-3 text-center text-sm font-medium transition",
                isActive
                  ? "bg-white text-[#2F3E35] shadow-[0_8px_22px_rgba(47,62,53,0.08)]"
                  : "text-[#53645A] hover:bg-white/60 hover:text-[#2F3E35]",
              ].join(" ")}
              href={item.href}
              key={item.id}
            >
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
