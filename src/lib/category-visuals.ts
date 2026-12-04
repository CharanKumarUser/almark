import type { LucideIcon } from "lucide-react";
import {
  BedDouble,
  BookOpen,
  Briefcase,
  BriefcaseMedical,
  Building2,
  Camera,
  Car,
  Cpu,
  Cog,
  Globe,
  GraduationCap,
  Hammer,
  Heart,
  Landmark,
  Music,
  Package,
  Paintbrush,
  Scissors,
  Shield,
  ShoppingBag,
  Sparkles,
  Sprout,
  Truck,
  TreePine,
  UtensilsCrossed,
  Wrench,
} from "lucide-react";

export interface CategoryVisual {
  icon: LucideIcon;
  iconClassName: string;
  glow: string;
  accent: string;
}

const categoryVisualMap: Record<string, CategoryVisual> = {
  Accommodation: {
    icon: BedDouble,
    iconClassName: "bg-[#fff4e8] text-[#c26a1b]",
    glow: "from-[#f5b21d]/25",
    accent: "from-[#f5b21d] to-[#e09a12]",
  },
  Astrology: {
    icon: Sparkles,
    iconClassName: "bg-[#f6efff] text-[#7a56d6]",
    glow: "from-[#7a56d6]/25",
    accent: "from-[#7a56d6] to-[#9b7ae8]",
  },
  "Automobiles & Two Wheelers": {
    icon: Car,
    iconClassName: "bg-[#fff0f0] text-[#c0392b]",
    glow: "from-[#e74c3c]/20",
    accent: "from-[#e74c3c] to-[#c0392b]",
  },
  "Beauty, Fitness & Sports": {
    icon: Scissors,
    iconClassName: "bg-[#f6efff] text-[#7a56d6]",
    glow: "from-[#7a56d6]/25",
    accent: "from-[#7a56d6] to-[#5c3fa8]",
  },
  "Business & Legal": {
    icon: BookOpen,
    iconClassName: "bg-[#eaf4fb] text-[#2471a3]",
    glow: "from-[#4b86f6]/20",
    accent: "from-[#4b86f6] to-[#2471a3]",
  },
  Education: {
    icon: GraduationCap,
    iconClassName: "bg-[#f1faff] text-[#3d78d9]",
    glow: "from-[#3d78d9]/20",
    accent: "from-[#3d78d9] to-[#4b86f6]",
  },
  "Events & Weddings": {
    icon: Camera,
    iconClassName: "bg-[#eef5ff] text-[#3d6fe0]",
    glow: "from-[#4b86f6]/25",
    accent: "from-[#4b86f6] to-[#3d6fe0]",
  },
  "Food & Restaurants": {
    icon: UtensilsCrossed,
    iconClassName: "bg-[#fff5e5] text-[#aa7110]",
    glow: "from-[#f5b21d]/25",
    accent: "from-[#f5b21d] to-[#aa7110]",
  },
  "Health & Medical": {
    icon: BriefcaseMedical,
    iconClassName: "bg-[#ebf9f0] text-[#2f9f56]",
    glow: "from-[#35b35d]/25",
    accent: "from-[#35b35d] to-[#2f9f56]",
  },
  "Home Services": {
    icon: Hammer,
    iconClassName: "bg-[#e9f4ff] text-[#4b86f6]",
    glow: "from-[#4b86f6]/25",
    accent: "from-[#4b86f6] to-[#3d78d9]",
  },
  "Transportation & Shipping": {
    icon: Truck,
    iconClassName: "bg-[#eef5ff] text-[#3d6fe0]",
    glow: "from-[#4b86f6]/20",
    accent: "from-[#4b86f6] to-[#35b35d]",
  },
  Travel: {
    icon: Globe,
    iconClassName: "bg-[#e8f8f5] text-[#1a8f6f]",
    glow: "from-[#35b35d]/20",
    accent: "from-[#35b35d] to-[#1a8f6f]",
  },
  "Building & Construction": {
    icon: Wrench,
    iconClassName: "bg-[#fdf2e9] text-[#ca6f1e]",
    glow: "from-[#f5b21d]/20",
    accent: "from-[#f5b21d] to-[#ca6f1e]",
  },
  "Real Estate": {
    icon: Building2,
    iconClassName: "bg-[#e9f4ff] text-[#4b86f6]",
    glow: "from-[#4b86f6]/25",
    accent: "from-[#4b86f6] to-[#35b35d]",
  },
  "Loans & Finance": {
    icon: ShoppingBag,
    iconClassName: "bg-[#fef9ec] text-[#b8860b]",
    glow: "from-[#f5b21d]/20",
    accent: "from-[#f5b21d] to-[#b8860b]",
  },
  Electronics: {
    icon: Cpu,
    iconClassName: "bg-[#f1faff] text-[#3d78d9]",
    glow: "from-[#4b86f6]/20",
    accent: "from-[#4b86f6] to-[#7a56d6]",
  },
  "B2B Services": {
    icon: Paintbrush,
    iconClassName: "bg-[#f8f0ff] text-[#8e44ad]",
    glow: "from-[#7a56d6]/25",
    accent: "from-[#7a56d6] to-[#8e44ad]",
  },
  Agriculture: {
    icon: Sprout,
    iconClassName: "bg-[#ebf9f0] text-[#2f9f56]",
    glow: "from-[#35b35d]/25",
    accent: "from-[#35b35d] to-[#1a8f6f]",
  },
  "Industrial & Machinery": {
    icon: Cog,
    iconClassName: "bg-[#eef5ff] text-[#3d6fe0]",
    glow: "from-[#4b86f6]/20",
    accent: "from-[#4b86f6] to-[#3d6fe0]",
  },
  "Office & School Supplies": {
    icon: Package,
    iconClassName: "bg-[#fff5e5] text-[#aa7110]",
    glow: "from-[#f5b21d]/15",
    accent: "from-[#f5b21d] to-[#4b86f6]",
  },
  "Security & Protection": {
    icon: Shield,
    iconClassName: "bg-[#e9f4ff] text-[#4b86f6]",
    glow: "from-[#4b86f6]/25",
    accent: "from-[#4b86f6] to-[#2471a3]",
  },
  "Housekeeping & Facility Management": {
    icon: Sparkles,
    iconClassName: "bg-[#f1faff] text-[#3d78d9]",
    glow: "from-[#3d78d9]/20",
    accent: "from-[#3d78d9] to-[#35b35d]",
  },
  "Government Services": {
    icon: TreePine,
    iconClassName: "bg-[#e9f7ef] text-[#196f3d]",
    glow: "from-[#35b35d]/20",
    accent: "from-[#35b35d] to-[#196f3d]",
  },
  "Personal Care": {
    icon: Heart,
    iconClassName: "bg-[#fef5fb] text-[#a93226]",
    glow: "from-[#e74c3c]/15",
    accent: "from-[#e74c3c] to-[#7a56d6]",
  },
  "Pets & Supplies": {
    icon: Heart,
    iconClassName: "bg-[#edfcee] text-[#1d8348]",
    glow: "from-[#35b35d]/20",
    accent: "from-[#35b35d] to-[#1d8348]",
  },
  "Jobs & Placement": {
    icon: Briefcase,
    iconClassName: "bg-[#eaf4fb] text-[#2471a3]",
    glow: "from-[#4b86f6]/20",
    accent: "from-[#4b86f6] to-[#2471a3]",
  },
  Entertainment: {
    icon: Music,
    iconClassName: "bg-[#fef5fb] text-[#a93226]",
    glow: "from-[#7a56d6]/20",
    accent: "from-[#7a56d6] to-[#a93226]",
  },
};

const fallbackVisual: CategoryVisual = {
  icon: Landmark,
  iconClassName: "bg-[#e9f4ff] text-[#4b86f6]",
  glow: "from-[#4b86f6]/20",
  accent: "from-[#4b86f6] to-[#35b35d]",
};

export function getCategoryVisual(categoryName: string): CategoryVisual {
  return categoryVisualMap[categoryName] ?? fallbackVisual;
}
