import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { businesses, categorySummaries } from "../../lib/businesses";

interface CategoryHubGridProps {
  city: string;
  onSelect: (searchQuery: string) => void;
  title?: string;
  description?: string;
  className?: string;
}

export function CategoryHubGrid({
  city,
  onSelect,
  title = "Explore by category",
  description = "Browse the services people search most.",
  className,
}: CategoryHubGridProps) {
  const cards = categorySummaries.map((category, index) => {
    const cityCount = businesses.filter(
      (business) => business.city === city && business.category === category.name,
    ).length;

    const accentClasses = [
      "from-[#e9f4ff] to-white text-[#4b86f6]",
      "from-[#fff5e5] to-white text-[#aa7110]",
      "from-[#ebf9f0] to-white text-[#2f9f56]",
      "from-[#f1faff] to-white text-[#3d78d9]",
    ];

    return {
      ...category,
      cityCount,
      accentClassName: accentClasses[index % accentClasses.length],
    };
  });

  return (
    <section className={cn("container directory-container", className)}>
      <div className="mb-8 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 className="font-display text-3xl leading-tight text-foreground md:text-4xl">{title}</h2>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground md:text-base">{description}</p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
        {cards.map((category, index) => (
          <motion.button
            key={category.name}
            type="button"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ delay: index * 0.05 }}
            onClick={() => onSelect(category.name)}
            className="group overflow-hidden rounded-[1.35rem] border border-border bg-white/84 text-left shadow-[0_12px_30px_rgba(86,128,165,0.08)] transition hover:-translate-y-1 hover:border-[#bfdcf7] hover:shadow-[0_18px_38px_rgba(86,128,165,0.16)]"
          >
            <div className="relative h-28 overflow-hidden">
              <img
                src={category.image}
                alt={category.name}
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(33,58,100,0.06),rgba(33,58,100,0.28))]" />
              <span
                className={cn(
                  "absolute left-3 top-3 rounded-full bg-gradient-to-r px-2.5 py-1 text-[0.62rem] font-bold uppercase tracking-[0.08em]",
                  category.accentClassName,
                )}
              >
                {category.cityCount > 0 ? `${category.cityCount} in ${city}` : `${category.count} total`}
              </span>
            </div>

            <div className="p-4">
              <h3 className="font-display text-[1.45rem] leading-snug text-foreground">{category.name}</h3>
              <p className="mt-2 min-h-[2.9rem] text-xs leading-5 text-muted-foreground">{category.description}</p>
              <div className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-primary">
                Explore
                <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
              </div>
            </div>
          </motion.button>
        ))}
      </div>
    </section>
  );
}
