import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn("h-8 w-8", className)} aria-hidden>
      <rect width="32" height="32" rx="7" className="fill-secondary" />
      <path d="M8 9h11l3 3-3 3H15v9h-4v-9H8z" className="fill-primary" />
    </svg>
  );
}
export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link to="/" className="flex items-center gap-2">
      <LogoMark />
      <span
        className={cn(
          "font-display text-lg font-bold tracking-tight",
          light ? "text-sidebar-accent-foreground" : "text-foreground",
        )}
      >
        Nyundo<span className="text-primary">.</span>
      </span>
    </Link>
  );
}
