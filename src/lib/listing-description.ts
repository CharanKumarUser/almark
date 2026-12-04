const IMPORT_METADATA_PATTERN =
  /\b(contact person|email|phone|state|skills|tags|verification|source|imported at|resume title|functional area|specialization|industry|experience(?:\s*\(years\))?)\s*:/i;

export function stripImportMetadata(value: string | null | undefined, fallback: string) {
  const compact = (value ?? "").replace(/\s+/g, " ").trim();

  if (!compact) {
    return fallback;
  }

  const metadataStart = compact.search(IMPORT_METADATA_PATTERN);
  const stripped = metadataStart >= 0 ? compact.slice(0, metadataStart).trim() : compact;

  return stripped || fallback;
}
