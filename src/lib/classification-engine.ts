import type { ListingProfileType } from "./listing-profiles";
import { normalizeListingProfileType } from "./listing-profiles";
import { resolveCategoryValue } from "./category-taxonomy";
import { matchAliasInText, normalizeCity, normalizeState, parseLocationString } from "./location-normalization";

export interface ClassificationHints {
  fileName?: string;
  sheetName?: string;
  defaultCategory?: string;
}

export interface ClassificationResult {
  category: string;
  subcategory: string | null;
  profileType: ListingProfileType;
  city: string;
  state: string;
}

interface CategoryRule {
  match: RegExp;
  category: string;
  profileType?: ListingProfileType;
  subcategory?: string;
}

const CATEGORY_RULES: CategoryRule[] = [
  { match: /freelanc/i, category: "Freelancers", profileType: "FREELANCER" },
  { match: /consult/i, category: "Consultants", profileType: "CONSULTANT" },
  { match: /engineer/i, category: "Engineers", profileType: "ENGINEER" },
  { match: /\bngo\b|social service/i, category: "NGO / Social Services", profileType: "NGO" },
  { match: /real estate|property/i, category: "Real Estate", profileType: "REAL_ESTATE_AGENT" },
  {
    match: /teaching|education|lecturer|professor|teacher/i,
    category: "Teaching / Education",
    profileType: "EDUCATION_PROVIDER",
  },
  { match: /contractor/i, category: "Contractors", profileType: "CONTRACTOR" },
  { match: /agency/i, category: "Agencies", profileType: "AGENCY" },
  { match: /export[\s/_-]*import|logistics|courier|shipping|freight/i, category: "Export / Import" },
  { match: /bank|insurance|finance|stockbroking/i, category: "Banking" },
  { match: /media planning/i, category: "Media Planning" },
  { match: /\bmedia\b/i, category: "Media Planning" },
  { match: /entertainment|advertising|pr\/event/i, category: "Entertainment / Media" },
  { match: /printing|packaging/i, category: "Printing / Packaging" },
  { match: /top management/i, category: "Top Management" },
];

const MEDIA_SUBCATEGORIES = ["Media Planning", "Advertising", "Brand Strategy", "Digital Media"];

/** Extract category from filenames like "Consultants-5017.xlsx" or "Engineers.xlsx". */
export function inferCategoryFromFileName(fileName: string) {
  const baseName = fileName.replace(/\.(csv|xlsx|xls)$/i, "").trim();
  const withoutCount = baseName.replace(/[-_]\d+$/, "").trim();
  const segments = withoutCount.split(/[-_\s]+/).filter(Boolean);

  for (const segment of segments) {
    for (const rule of CATEGORY_RULES) {
      if (rule.match.test(segment)) {
        return rule;
      }
    }

    const resolved = resolveCategoryValue(segment, null);

    if (resolved.category && resolved.category !== segment) {
      return { match: /.*/, category: resolved.category, profileType: undefined };
    }
  }

  const whole = withoutCount.replace(/[-_]/g, " ");

  for (const rule of CATEGORY_RULES) {
    if (rule.match.test(whole)) {
      return rule;
    }
  }

  return null;
}

export function inferCategoryFromText(...sources: Array<string | null | undefined>) {
  const combined = sources.filter(Boolean).join(" ");

  for (const rule of CATEGORY_RULES) {
    if (rule.match.test(combined)) {
      return rule;
    }
  }

  return null;
}

export function inferLocationFromText(...sources: Array<string | null | undefined>) {
  const combined = sources.filter(Boolean).join(" ");
  const parsed = parseLocationString(combined);
  const stateMatch = matchAliasInText(combined, "state");
  const cityMatch = matchAliasInText(combined, "city");

  return {
    city: parsed.city || cityMatch?.canonical || "",
    state: parsed.state || stateMatch?.canonical || cityMatch?.state || "",
    area: parsed.area,
  };
}

export function classifyImportContext(
  hints: ClassificationHints,
  rowContext: {
    category?: string;
    subcategory?: string;
    specialization?: string;
    industry?: string;
    functionalArea?: string;
    skills?: string[];
    location?: string;
    city?: string;
    state?: string;
    profileType?: string;
  } = {},
): ClassificationResult {
  const fileRule = hints.fileName ? inferCategoryFromFileName(hints.fileName) : null;
  const textRule = inferCategoryFromText(
    hints.fileName,
    hints.sheetName,
    hints.defaultCategory,
    rowContext.category,
    rowContext.subcategory,
    rowContext.specialization,
    rowContext.industry,
    rowContext.functionalArea,
    rowContext.skills?.join(" "),
    rowContext.location,
  );

  const rule = textRule ?? fileRule;
  const location = inferLocationFromText(
    rowContext.location,
    rowContext.city,
    rowContext.state,
    hints.fileName,
    hints.sheetName,
  );

  const rawCategory =
    rowContext.category ||
    rule?.category ||
    hints.defaultCategory ||
    (fileRule?.category ?? "");

  const resolved = resolveCategoryValue(rawCategory, rowContext.subcategory ?? rule?.subcategory ?? null);

  let subcategory = resolved.subcategory;

  if (/media planning/i.test(`${rawCategory} ${rowContext.specialization ?? ""}`)) {
    subcategory = subcategory ?? "Media Planning";
  }

  const profileType = normalizeListingProfileType(
    rowContext.profileType || rule?.profileType || fileRule?.profileType || "BUSINESS",
  );

  return {
    category: rule?.category ?? resolved.category,
    subcategory,
    profileType,
    city: normalizeCity(rowContext.city || location.city),
    state: normalizeState(rowContext.state || location.state),
  };
}

export function getCategoryRules() {
  return CATEGORY_RULES.map((rule) => ({
    pattern: rule.match.source,
    category: rule.category,
    profileType: rule.profileType ?? null,
  }));
}

export function getMediaSubcategories() {
  return [...MEDIA_SUBCATEGORIES];
}
