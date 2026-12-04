import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface CategoryCardProps {
  title: string;
  count: number;
  description: string;
  onClick?: () => void;
  className?: string;
}

export function CategoryCard({
  title,
  count,
  description,
  onClick,
  className,
}: CategoryCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "group rounded-[1.5rem] border border-[#d8e8f3] bg-white/88 p-5 text-left shadow-[0_16px_36px_rgba(86,128,165,0.08)] transition hover:-translate-y-1 hover:border-[#bed8f6] hover:shadow-[0_22px_44px_rgba(86,128,165,0.14)]",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-lg font-display font-semibold text-foreground">{title}</p>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p>
        </div>
        <span className="rounded-full bg-[#edf6ff] px-3 py-1 text-xs font-bold text-[#3566c9]">
          {count}
        </span>
      </div>
      <div className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary">
        Explore
        <ArrowRight className="size-4 transition group-hover:translate-x-1" />
      </div>
    </button>
  );
}
