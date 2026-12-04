import { majorCityOptions, stateOptions } from "./businesses";

export type LocationKind = "city" | "state" | "area";

export interface NormalizedLocation {
  city: string;
  state: string;
  area: string;
}

/** Canonical alias map for Indian locations used during import and search. */
export const LOCATION_ALIASES: Record<string, { canonical: string; kind: LocationKind; state?: string }> = {
  ap: { canonical: "Andhra Pradesh", kind: "state" },
  "andhra pradesh": { canonical: "Andhra Pradesh", kind: "state" },
  ts: { canonical: "Telangana", kind: "state" },
  telangana: { canonical: "Telangana", kind: "state" },
  ka: { canonical: "Karnataka", kind: "state" },
  karnataka: { canonical: "Karnataka", kind: "state" },
  mh: { canonical: "Maharashtra", kind: "state" },
  maharashtra: { canonical: "Maharashtra", kind: "state" },
  tn: { canonical: "Tamil Nadu", kind: "state" },
  "tamil nadu": { canonical: "Tamil Nadu", kind: "state" },
  hyd: { canonical: "Hyderabad", kind: "city", state: "Telangana" },
  hyderabad: { canonical: "Hyderabad", kind: "city", state: "Telangana" },
  secunderabad: { canonical: "Hyderabad", kind: "city", state: "Telangana" },
  blr: { canonical: "Bengaluru", kind: "city", state: "Karnataka" },
  bng: { canonical: "Bengaluru", kind: "city", state: "Karnataka" },
  bangalore: { canonical: "Bengaluru", kind: "city", state: "Karnataka" },
  bengaluru: { canonical: "Bengaluru", kind: "city", state: "Karnataka" },
  bombay: { canonical: "Mumbai", kind: "city", state: "Maharashtra" },
  mumbai: { canonical: "Mumbai", kind: "city", state: "Maharashtra" },
  belgaum: { canonical: "Belagavi", kind: "city", state: "Karnataka" },
  belagavi: { canonical: "Belagavi", kind: "city", state: "Karnataka" },
  vizag: { canonical: "Visakhapatnam", kind: "city", state: "Andhra Pradesh" },
  visakhapatnam: { canonical: "Visakhapatnam", kind: "city", state: "Andhra Pradesh" },
  vijayawada: { canonical: "Vijayawada", kind: "city", state: "Andhra Pradesh" },
  chennai: { canonical: "Chennai", kind: "city", state: "Tamil Nadu" },
  delhi: { canonical: "Delhi", kind: "city", state: "Delhi" },
  pune: { canonical: "Pune", kind: "city", state: "Maharashtra" },
  anantapur: { canonical: "Anantapur", kind: "city", state: "Andhra Pradesh" },
  kadapa: { canonical: "Kadapa", kind: "city", state: "Andhra Pradesh" },
};

function normalizeKey(value: string) {
  return value.trim().toLowerCase().replace(/[_-]+/g, " ").replace(/\s+/g, " ");
}

function toTitleCase(value: string) {
  return value.replace(/\w\S*/g, (token) => token[0].toUpperCase() + token.slice(1).toLowerCase());
}

export function resolveLocationAlias(value: string, kind?: LocationKind) {
  const key = normalizeKey(value);
  const entry = LOCATION_ALIASES[key];

  if (!entry) {
    return null;
  }

  if (kind && entry.kind !== kind) {
    return null;
  }

  return entry;
}

export function matchAliasInText(text: string, kind?: LocationKind) {
  const normalized = normalizeKey(text).replace(/[./-]+/g, " ");

  for (const [alias, entry] of Object.entries(LOCATION_ALIASES)) {
    if (kind && entry.kind !== kind) {
      continue;
    }

    const pattern = new RegExp(`(^|[^a-z])${alias.replace(/\s+/g, "\\s+")}([^a-z]|$)`, "i");

    if (pattern.test(normalized)) {
      return entry;
    }
  }

  return null;
}

export function normalizeState(value: string) {
  const trimmed = value.trim();

  if (!trimmed) {
    return "";
  }

  const alias = resolveLocationAlias(trimmed, "state");

  if (alias) {
    return alias.canonical;
  }

  return (
    stateOptions.find((state) => state.toLowerCase() === trimmed.toLowerCase()) ?? toTitleCase(trimmed)
  );
}

export function normalizeCity(value: string, inferredState = "") {
  const trimmed = value.trim();

  if (!trimmed) {
    return "";
  }

  if (resolveLocationAlias(trimmed, "state") || stateOptions.some((s) => s.toLowerCase() === trimmed.toLowerCase())) {
    return "";
  }

  const alias = resolveLocationAlias(trimmed, "city") ?? matchAliasInText(trimmed, "city");

  if (alias) {
    return alias.canonical;
  }

  const fromMajor = majorCityOptions.find((city) => city.toLowerCase() === trimmed.toLowerCase());

  return fromMajor ?? toTitleCase(trimmed);
}

export function parseLocationString(value: string): NormalizedLocation {
  const raw = value.trim();

  if (!raw) {
    return { city: "", state: "", area: "" };
  }

  const normalizedInput = raw
    .replace(/[_]+/g, " ")
    .replace(/[()]/g, ",")
    .replace(/\s*\/\s*/g, ",")
    .replace(/\s*-\s*/g, ",");
  const parts = normalizedInput.split(",").map((p) => p.trim()).filter(Boolean);
  const textState = matchAliasInText(raw, "state");
  const textCity = matchAliasInText(raw, "city");

  let state = textState?.canonical ?? "";
  let city = textCity?.canonical ?? "";

  for (const part of parts) {
    const partState = normalizeState(part);

    if (partState && stateOptions.some((s) => s.toLowerCase() === partState.toLowerCase())) {
      state = partState;
      continue;
    }

    const partCity = normalizeCity(part, state);

    if (partCity && !city) {
      city = partCity;
      if (!state && resolveLocationAlias(partCity, "city")?.state) {
        state = resolveLocationAlias(partCity, "city")!.state!;
      }
    }
  }

  if (!city) {
    const fallback = majorCityOptions.find((c) => raw.toLowerCase().includes(c.toLowerCase()));
    city = fallback ?? "";
  }

  if (!state && city) {
    state = resolveLocationAlias(city, "city")?.state ?? "";
  }

  const area =
    parts.find((p) => {
      const lower = p.toLowerCase();
      return lower !== city.toLowerCase() && lower !== state.toLowerCase();
    }) ?? "";

  return { city, state, area };
}

export function getLocationAliasEntries() {
  return Object.entries(LOCATION_ALIASES).map(([alias, entry]) => ({
    alias,
    canonicalName: entry.canonical,
    kind: entry.kind,
    stateName: entry.state ?? null,
  }));
}
