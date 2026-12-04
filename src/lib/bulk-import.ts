import { inflateRawSync } from "node:zlib";
import { BUSINESS_IMAGE_FALLBACK_URL } from "./business-images";
import { type BusinessStatus } from "./businesses";
import { generateBusinessSlug } from "./supabase-businesses";
import {
  getListingProfileTypeLabel,
  normalizeListingProfileType,
  normalizeListingSourceType,
  normalizeListingVerificationStatus,
  type ListingProfileType,
} from "./listing-profiles";
import { majorCityOptions, stateOptions } from "./businesses";
import { classifyImportContext } from "./classification-engine";
import { resolveCategoryValue } from "./category-taxonomy";

export interface ImportSourceRow {
  rowNumber: number;
  values: Record<string, string>;
}

export interface NormalizedImportListing {
  name: string;
  slug: string;
  profileType: ListingProfileType;
  category: string;
  subcategory?: string | null;
  state?: string | null;
  city: string;
  area: string;
  address: string;
  phone: string;
  whatsapp?: string | null;
  email?: string | null;
  description: string;
  openingTime: string;
  closingTime: string;
  skills: string[];
  specialization?: string | null;
  functionalArea?: string | null;
  industry?: string | null;
  tags: string[];
  experienceYears?: number | null;
  verificationStatus: string;
  sourceType: string;
  importedAt: string;
  resumeTitle?: string | null;
  contactPerson?: string | null;
  rating: number;
  status: BusinessStatus;
  planType: "FREE";
  imageUrl: string;
}

export interface ImportPreviewRow {
  rowNumber: number;
  status: "ready" | "duplicate" | "error";
  issues: string[];
  duplicateReason?: string | null;
  source: Record<string, string>;
  normalized: NormalizedImportListing;
}

export interface ImportPreviewResult {
  fileName: string;
  detectedHeaders: string[];
  rows: ImportPreviewRow[];
  classification?: {
    category: string;
    subcategory: string | null;
    profileType: string;
    city: string;
    state: string;
  };
  summary: {
    totalRows: number;
    readyRows: number;
    duplicateRows: number;
    errorRows: number;
  };
}

const DEFAULT_OPENING_TIME = "9:00 AM";
const DEFAULT_CLOSING_TIME = "6:00 PM";
const DEFAULT_IMPORT_STATUS: BusinessStatus = "APPROVED";

const STATE_LOCATION_ALIASES: Record<string, string> = {
  ap: "Andhra Pradesh",
  "andhra pradesh": "Andhra Pradesh",
  ts: "Telangana",
  telangana: "Telangana",
  ka: "Karnataka",
  karnataka: "Karnataka",
};

const CITY_LOCATION_ALIASES: Record<string, string> = {
  anantapur: "Anantapur",
  anantapuram: "Anantapur",
  kadapa: "Kadapa",
  cuddapah: "Kadapa",
  hyd: "Hyderabad",
  hyderabad: "Hyderabad",
  blr: "Bengaluru",
  bng: "Bengaluru",
  bangalore: "Bengaluru",
  bengaluru: "Bengaluru",
  belgaum: "Belgaum",
  belagavi: "Belgaum",
};

const IMPORT_CATEGORY_OVERRIDES: Array<{
  match: RegExp;
  category: string;
  profileType?: ListingProfileType;
}> = [
  { match: /freelanc/i, category: "Freelancers", profileType: "FREELANCER" },
  { match: /consult/i, category: "Consultants", profileType: "CONSULTANT" },
  { match: /engineer/i, category: "Engineers", profileType: "ENGINEER" },
  { match: /\bngo\b|social service/i, category: "NGO / Social Services", profileType: "NGO" },
  { match: /real estate|property/i, category: "Real Estate", profileType: "REAL_ESTATE_AGENT" },
  { match: /teaching|education|lecturer|professor|teacher/i, category: "Teaching / Education", profileType: "EDUCATION_PROVIDER" },
  { match: /contractor/i, category: "Contractors", profileType: "CONTRACTOR" },
  { match: /agency/i, category: "Agencies", profileType: "AGENCY" },
  { match: /export[\s/_-]*import|logistics|courier|shipping|freight/i, category: "Export / Import" },
  { match: /bank|insurance|finance|stockbroking/i, category: "Banking" },
  { match: /media planning/i, category: "Media Planning" },
  { match: /entertainment|advertising|pr\/event/i, category: "Entertainment / Media" },
  { match: /printing|packaging/i, category: "Printing / Packaging" },
  { match: /top management/i, category: "Top Management" },
];

const HEADER_ALIASES: Record<string, string[]> = {
  name: ["name", "company name", "business name", "listing name", "full name"],
  email: ["email", "email id", "mail", "e-mail"],
  phone: ["mobile", "mobile no", "mobile number", "phone", "phone number", "contact number"],
  whatsapp: ["whatsapp", "whatsapp number"],
  category: ["category", "main category"],
  subcategory: ["subcategory", "sub category"],
  profileType: ["profile type", "profile_type", "listing type"],
  state: ["state", "province"],
  city: ["city", "current city"],
  currentLocation: ["current location", "location", "preferred location"],
  area: ["area", "locality", "place"],
  address: ["address", "full address"],
  description: ["description", "profile summary", "about"],
  functionalArea: ["functional area", "functional_area"],
  specialization: ["area of specialization", "specialization", "specialisation"],
  industry: ["industry", "industry type"],
  resumeTitle: ["resume title", "headline", "title"],
  skills: ["key skills", "skills", "skill set"],
  tags: ["tags", "keywords"],
  experienceYears: ["experience", "experience years", "years of experience"],
  verificationStatus: ["verification status", "verified"],
  gender: ["gender"],
  contactPerson: ["contact person", "contact person name"],
};

function normalizeText(value: string | null | undefined) {
  return (value ?? "").trim();
}

function normalizeLooseText(value: string | null | undefined) {
  return normalizeText(value)
    .toLowerCase()
    .replace(/[()]/g, " ")
    .replace(/[^\w\s,/.-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function toTitleCase(value: string) {
  return value.replace(/\w\S*/g, (token) => token[0].toUpperCase() + token.slice(1).toLowerCase());
}

function normalizeHeader(value: string) {
  return value.trim().toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function parseDelimitedValues(value: string) {
  return [...new Set(
    value
      .split(/[,/|;\n]+/)
      .map((item) => item.trim())
      .filter(Boolean),
  )];
}

function matchAliasFromText(value: string, aliases: Record<string, string>) {
  const normalizedValue = normalizeLooseText(value);
  const compactValue = normalizedValue.replace(/[./-]+/g, " ");

  for (const [alias, canonicalValue] of Object.entries(aliases)) {
    const normalizedAlias = normalizeLooseText(alias);
    const aliasPattern = new RegExp(`(^|[^a-z])${normalizedAlias.replace(/\s+/g, "\\s+")}([^a-z]|$)`, "i");

    if (aliasPattern.test(compactValue)) {
      return canonicalValue;
    }
  }

  return null;
}

function normalizeExplicitState(value: string) {
  const aliasMatch = matchAliasFromText(value, STATE_LOCATION_ALIASES);

  if (aliasMatch) {
    return aliasMatch;
  }

  const normalizedValue = normalizeText(value);

  if (!normalizedValue) {
    return "";
  }

  return stateOptions.find((state) => state.toLowerCase() === normalizedValue.toLowerCase()) ?? "";
}

function normalizeExplicitCity(value: string) {
  if (normalizeExplicitState(value)) {
    return "";
  }

  const aliasMatch = matchAliasFromText(value, CITY_LOCATION_ALIASES);

  if (aliasMatch) {
    return aliasMatch;
  }

  const normalizedValue = normalizeText(value);

  if (!normalizedValue) {
    return "";
  }

  const segmentedParts = normalizedValue
    .replace(/[()]/g, ",")
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
  const nonStatePart = segmentedParts.find((part) => !normalizeExplicitState(part));

  if (nonStatePart) {
    const nonStateAliasMatch = matchAliasFromText(nonStatePart, CITY_LOCATION_ALIASES);

    if (nonStateAliasMatch) {
      return nonStateAliasMatch;
    }

    return toTitleCase(nonStatePart);
  }

  return (
    majorCityOptions.find((city) => city.toLowerCase() === normalizedValue.toLowerCase()) ??
    toTitleCase(normalizedValue)
  );
}

function escapeXmlText(value: string) {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function cleanPhoneNumber(value: string) {
  const normalizedDigits = value.replace(/[^\d+]/g, "");
  return normalizedDigits.startsWith("+") ? normalizedDigits : normalizedDigits.replace(/^0+/, "");
}

function parseExperienceYears(value: string) {
  const match = value.match(/\d+/);

  if (!match) {
    return null;
  }

  const parsed = Number(match[0]);
  return Number.isFinite(parsed) ? parsed : null;
}

function buildLookupKey(...parts: Array<string | null | undefined>) {
  return parts
    .map((part) => normalizeText(part).toLowerCase())
    .filter(Boolean)
    .join("::");
}

function inferProfileType({
  explicitProfileType,
  defaultProfileType,
  category,
  fileName,
}: {
  explicitProfileType: string;
  defaultProfileType: string;
  category: string;
  fileName: string;
}) {
  const source = `${explicitProfileType} ${defaultProfileType} ${category} ${fileName}`.toLowerCase();

  if (source.includes("freelancer")) return "FREELANCER";
  if (source.includes("consult")) return "CONSULTANT";
  if (source.includes("engineer")) return "ENGINEER";
  if (source.includes("ngo")) return "NGO";
  if (source.includes("real estate")) return "REAL_ESTATE_AGENT";
  if (source.includes("education")) return "EDUCATION_PROVIDER";
  if (source.includes("contractor")) return "CONTRACTOR";
  if (source.includes("agency")) return "AGENCY";
  if (source.includes("service")) return "SERVICE";

  return normalizeListingProfileType(explicitProfileType || defaultProfileType);
}

function parseLocation(value: string) {
  const rawValue = normalizeText(value);

  if (!rawValue) {
    return {
      state: "",
      city: "",
      area: "",
    };
  }

  const normalizedInput = rawValue
    .replace(/[()]/g, ",")
    .replace(/\s*\/\s*/g, ",")
    .replace(/\s*-\s*/g, ",");
  const parts = normalizedInput
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
  const matchedState = matchAliasFromText(rawValue, STATE_LOCATION_ALIASES) ?? "";
  const matchedCity = matchAliasFromText(rawValue, CITY_LOCATION_ALIASES) ?? "";
  const fallbackCity =
    majorCityOptions.find((city) => rawValue.toLowerCase().includes(city.toLowerCase())) ?? "";
  const candidateCity =
    parts
      .map((part) => normalizeExplicitCity(part))
      .find((part) => {
        if (!part) {
          return false;
        }

        if (matchedState && part.toLowerCase() === matchedState.toLowerCase()) {
          return false;
        }

        return normalizeExplicitState(part) !== part;
      }) ?? "";
  const resolvedCity = matchedCity || fallbackCity || candidateCity || "";
  const resolvedState =
    matchedState ||
    parts.map((part) => normalizeExplicitState(part)).find(Boolean) ||
    "";
  const area = parts
    .map((part) => part.trim())
    .find((part) => {
      const normalizedPart = part.toLowerCase();

      return (
        normalizedPart.length > 0 &&
        normalizedPart !== resolvedCity.toLowerCase() &&
        normalizedPart !== resolvedState.toLowerCase()
      );
    }) ?? "";

  return {
    state: resolvedState,
    city: resolvedCity,
    area,
  };
}

function inferCategoryOverride(values: string[]) {
  const source = values.filter(Boolean).join(" ").toLowerCase();

  for (const override of IMPORT_CATEGORY_OVERRIDES) {
    if (override.match.test(source)) {
      return override;
    }
  }

  return null;
}

function buildDescription({
  description,
  resumeTitle,
  specialization,
  functionalArea,
  profileType,
}: {
  description: string;
  resumeTitle: string;
  specialization: string;
  functionalArea: string;
  profileType: ListingProfileType;
}) {
  const directDescription = normalizeText(description);

  if (directDescription) {
    return directDescription;
  }

  const summaryParts = [resumeTitle, specialization, functionalArea]
    .map((item) => normalizeText(item))
    .filter(Boolean);

  if (summaryParts.length > 0) {
    return summaryParts.join(" • ");
  }

  return `Imported ${getListingProfileTypeLabel(profileType).toLowerCase()} listing on Allmark.`;
}

function collectMappedValue(
  row: Record<string, string>,
  normalizedHeaderMap: Map<string, string>,
  key: keyof typeof HEADER_ALIASES,
) {
  const candidateHeaders = HEADER_ALIASES[key];

  for (const candidate of candidateHeaders) {
    const match = normalizedHeaderMap.get(normalizeHeader(candidate));

    if (match) {
      return normalizeText(row[match]);
    }
  }

  return "";
}

function parseCsvText(text: string) {
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentCell = "";
  let isQuoted = false;

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    const nextChar = text[index + 1];

    if (char === '"') {
      if (isQuoted && nextChar === '"') {
        currentCell += '"';
        index += 1;
      } else {
        isQuoted = !isQuoted;
      }
      continue;
    }

    if (char === "," && !isQuoted) {
      currentRow.push(currentCell);
      currentCell = "";
      continue;
    }

    if ((char === "\n" || char === "\r") && !isQuoted) {
      if (char === "\r" && nextChar === "\n") {
        index += 1;
      }

      currentRow.push(currentCell);
      rows.push(currentRow);
      currentRow = [];
      currentCell = "";
      continue;
    }

    currentCell += char;
  }

  if (currentCell.length > 0 || currentRow.length > 0) {
    currentRow.push(currentCell);
    rows.push(currentRow);
  }

  return rows.filter((row) => row.some((cell) => normalizeText(cell).length > 0));
}

function columnLettersToIndex(reference: string) {
  const letters = reference.replace(/\d+/g, "");
  let result = 0;

  for (const letter of letters) {
    result = result * 26 + (letter.charCodeAt(0) - 64);
  }

  return Math.max(0, result - 1);
}

function unzipEntries(bytes: Uint8Array) {
  const entries = new Map<string, Uint8Array>();
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const decoder = new TextDecoder();
  let offset = 0;

  while (offset + 30 <= bytes.length) {
    const signature = view.getUint32(offset, true);

    if (signature === 0x02014b50 || signature === 0x06054b50) {
      break;
    }

    if (signature !== 0x04034b50) {
      offset += 1;
      continue;
    }

    const compressionMethod = view.getUint16(offset + 8, true);
    const compressedSize = view.getUint32(offset + 18, true);
    const fileNameLength = view.getUint16(offset + 26, true);
    const extraFieldLength = view.getUint16(offset + 28, true);
    const fileNameStart = offset + 30;
    const fileName = decoder.decode(bytes.slice(fileNameStart, fileNameStart + fileNameLength));
    const dataStart = fileNameStart + fileNameLength + extraFieldLength;
    const dataEnd = dataStart + compressedSize;

    if (dataEnd > bytes.length) {
      break;
    }

    const compressedData = bytes.slice(dataStart, dataEnd);
    const entryBytes =
      compressionMethod === 8
        ? inflateRawSync(compressedData)
        : compressionMethod === 0
          ? compressedData
          : null;

    if (entryBytes) {
      entries.set(fileName, entryBytes);
    }

    offset = dataEnd;
  }

  return entries;
}

function getZipText(entries: Map<string, Uint8Array>, path: string) {
  const bytes = entries.get(path);

  if (!bytes) {
    return "";
  }

  return new TextDecoder().decode(bytes);
}

function parseSharedStrings(xml: string) {
  const values: string[] = [];
  const sharedStringPattern = /<si[\s\S]*?>([\s\S]*?)<\/si>/g;

  for (const match of xml.matchAll(sharedStringPattern)) {
    const rawText = [...match[1].matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)]
      .map((item) => escapeXmlText(item[1] ?? ""))
      .join("");
    values.push(rawText);
  }

  return values;
}

function resolveFirstWorksheetPath(entries: Map<string, Uint8Array>) {
  const workbookXml = getZipText(entries, "xl/workbook.xml");
  const relsXml = getZipText(entries, "xl/_rels/workbook.xml.rels");
  const firstSheetMatch = workbookXml.match(/<sheet[^>]*r:id="([^"]+)"/);

  if (firstSheetMatch && relsXml) {
    const relationPattern = new RegExp(
      `<Relationship[^>]*Id="${firstSheetMatch[1]}"[^>]*Target="([^"]+)"`,
      "i",
    );
    const relationMatch = relsXml.match(relationPattern);

    if (relationMatch?.[1]) {
      return `xl/${relationMatch[1].replace(/^\/+/, "")}`;
    }
  }

  return [...entries.keys()].find((key) => key.startsWith("xl/worksheets/sheet")) ?? "";
}

function parseWorksheetXml(xml: string, sharedStrings: string[]) {
  const rows: string[][] = [];
  const rowPattern = /<row\b[^>]*>([\s\S]*?)<\/row>/g;
  const cellPattern = /<c\b([^>]*)>([\s\S]*?)<\/c>/g;

  for (const rowMatch of xml.matchAll(rowPattern)) {
    const cells: string[] = [];

    for (const cellMatch of rowMatch[1].matchAll(cellPattern)) {
      const attributes = cellMatch[1] ?? "";
      const rawCell = cellMatch[2] ?? "";
      const cellReference = attributes.match(/\br="([^"]+)"/)?.[1] ?? "";
      const cellType = attributes.match(/\bt="([^"]+)"/)?.[1] ?? "";
      const cellIndex = cellReference ? columnLettersToIndex(cellReference) : cells.length;
      const rawValue =
        rawCell.match(/<v>([\s\S]*?)<\/v>/)?.[1] ??
        rawCell.match(/<t[^>]*>([\s\S]*?)<\/t>/)?.[1] ??
        "";

      let value = escapeXmlText(rawValue);

      if (cellType === "s") {
        value = sharedStrings[Number(rawValue) || 0] ?? "";
      } else if (cellType === "inlineStr") {
        value = escapeXmlText(rawCell.match(/<t[^>]*>([\s\S]*?)<\/t>/)?.[1] ?? "");
      }

      while (cells.length < cellIndex) {
        cells.push("");
      }

      cells[cellIndex] = value;
    }

    rows.push(cells);
  }

  return rows.filter((row) => row.some((cell) => normalizeText(cell).length > 0));
}

async function parseWorkbookRows(file: File) {
  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";

  if (extension === "csv") {
    return parseCsvText(await file.text());
  }

  if (extension !== "xlsx") {
    throw new Error("Upload a CSV or XLSX file.");
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const entries = unzipEntries(bytes);
  const sharedStrings = parseSharedStrings(getZipText(entries, "xl/sharedStrings.xml"));
  const worksheetPath = resolveFirstWorksheetPath(entries);

  if (!worksheetPath) {
    throw new Error("We couldn't find the first worksheet in this XLSX file.");
  }

  return parseWorksheetXml(getZipText(entries, worksheetPath), sharedStrings);
}

async function parseSourceRows(file: File) {
  const matrix = await parseWorkbookRows(file);

  if (matrix.length === 0) {
    return {
      detectedHeaders: [],
      rows: [] as ImportSourceRow[],
    };
  }

  const [headerRow, ...dataRows] = matrix;
  const detectedHeaders = headerRow.map((header) => normalizeText(header));

  return {
    detectedHeaders,
    rows: dataRows.map((row, index) => ({
      rowNumber: index + 2,
      values: Object.fromEntries(
        headerRow.map((header, headerIndex) => [normalizeText(header), normalizeText(row[headerIndex])]),
      ),
    })),
  };
}

function buildHeaderMap(headers: string[]) {
  return new Map(headers.map((header) => [normalizeHeader(header), header]));
}

function buildNormalizedImportListing({
  sourceRow,
  headerMap,
  fileName,
  defaultCategory,
  defaultProfileType,
  importedAt,
  existingSlugs,
}: {
  sourceRow: ImportSourceRow;
  headerMap: Map<string, string>;
  fileName: string;
  defaultCategory: string;
  defaultProfileType: string;
  importedAt: string;
  existingSlugs: Set<string>;
}) {
  const rawName = collectMappedValue(sourceRow.values, headerMap, "name");
  const rawCategory = collectMappedValue(sourceRow.values, headerMap, "category") || defaultCategory;
  const rawSubcategory = collectMappedValue(sourceRow.values, headerMap, "subcategory");
  const rawLocation = collectMappedValue(sourceRow.values, headerMap, "currentLocation");
  const rawCity = collectMappedValue(sourceRow.values, headerMap, "city");
  const rawState = collectMappedValue(sourceRow.values, headerMap, "state");
  const functionalArea = collectMappedValue(sourceRow.values, headerMap, "functionalArea");
  const industry = collectMappedValue(sourceRow.values, headerMap, "industry");
  const parsedLocation = parseLocation(rawLocation || `${rawCity}, ${rawState}`);
  const classification = classifyImportContext(
    { fileName, defaultCategory },
    {
      category: rawCategory,
      subcategory: rawSubcategory,
      specialization: collectMappedValue(sourceRow.values, headerMap, "specialization"),
      industry,
      functionalArea,
      location: rawLocation,
      city: rawCity,
      state: rawState,
      profileType: collectMappedValue(sourceRow.values, headerMap, "profileType"),
    },
  );
  const inferredCategoryOverride = inferCategoryOverride([
    fileName,
    rawCategory,
    rawSubcategory,
    rawLocation,
    rawCity,
    rawState,
    functionalArea,
    industry,
  ]);
  const profileType = inferProfileType({
    explicitProfileType:
      collectMappedValue(sourceRow.values, headerMap, "profileType") ||
      classification.profileType ||
      inferredCategoryOverride?.profileType ||
      "",
    defaultProfileType,
    category: classification.category || inferredCategoryOverride?.category || rawCategory,
    fileName,
  });
  const resolvedCategory = resolveCategoryValue(
    classification.category ||
      rawCategory ||
      inferredCategoryOverride?.category ||
      getListingProfileTypeLabel(profileType),
    classification.subcategory ?? rawSubcategory,
  );
  const phone = cleanPhoneNumber(collectMappedValue(sourceRow.values, headerMap, "phone"));
  const email = collectMappedValue(sourceRow.values, headerMap, "email").toLowerCase();
  const baseSlug = generateBusinessSlug(`${rawName} ${parsedLocation.city || rawCity || ""}`) || `listing-${sourceRow.rowNumber}`;
  let slug = baseSlug;

  while (existingSlugs.has(slug)) {
    slug = `${baseSlug}-${sourceRow.rowNumber}`;
  }

  existingSlugs.add(slug);

  const specialization = collectMappedValue(sourceRow.values, headerMap, "specialization");
  const resumeTitle = collectMappedValue(sourceRow.values, headerMap, "resumeTitle");
  const description = buildDescription({
    description: collectMappedValue(sourceRow.values, headerMap, "description"),
    resumeTitle,
    specialization,
    functionalArea,
    profileType,
  });
  const skills = parseDelimitedValues(collectMappedValue(sourceRow.values, headerMap, "skills"));
  const tags = parseDelimitedValues(collectMappedValue(sourceRow.values, headerMap, "tags"));
  const gender = collectMappedValue(sourceRow.values, headerMap, "gender");

  if (gender) {
    tags.push(gender);
  }

  return {
    name: rawName || `Imported Listing ${sourceRow.rowNumber}`,
    slug,
    profileType,
    category: classification.category || inferredCategoryOverride?.category || resolvedCategory.category,
    subcategory: classification.subcategory ?? resolvedCategory.subcategory,
    state: classification.state || normalizeExplicitState(rawState) || parsedLocation.state || null,
    city: classification.city || normalizeExplicitCity(rawCity) || parsedLocation.city || "India",
    area:
      collectMappedValue(sourceRow.values, headerMap, "area") || parsedLocation.area || "Local area",
    address: collectMappedValue(sourceRow.values, headerMap, "address") || "Address to be updated",
    phone,
    whatsapp:
      cleanPhoneNumber(collectMappedValue(sourceRow.values, headerMap, "whatsapp")) || phone || null,
    email: email || null,
    description,
    openingTime: DEFAULT_OPENING_TIME,
    closingTime: DEFAULT_CLOSING_TIME,
    skills,
    specialization: specialization || null,
    functionalArea: functionalArea || null,
    industry: collectMappedValue(sourceRow.values, headerMap, "industry") || null,
    tags: [...new Set(tags)],
    experienceYears: parseExperienceYears(
      collectMappedValue(sourceRow.values, headerMap, "experienceYears"),
    ),
    verificationStatus: normalizeListingVerificationStatus(
      collectMappedValue(sourceRow.values, headerMap, "verificationStatus"),
    ),
    sourceType: normalizeListingSourceType("IMPORT"),
    importedAt,
    resumeTitle: resumeTitle || null,
    contactPerson:
      collectMappedValue(sourceRow.values, headerMap, "contactPerson") || rawName || null,
    rating: 0,
    status: DEFAULT_IMPORT_STATUS,
    planType: "FREE",
    imageUrl: BUSINESS_IMAGE_FALLBACK_URL,
  } satisfies NormalizedImportListing;
}

function buildPreviewRow({
  sourceRow,
  normalizedRow,
  existingPhoneCityKeys,
  existingEmailCityKeys,
  existingNameCityKeys,
  seenPhoneCityKeys,
  seenEmailCityKeys,
  seenNameCityKeys,
}: {
  sourceRow: ImportSourceRow;
  normalizedRow: NormalizedImportListing;
  existingPhoneCityKeys: Set<string>;
  existingEmailCityKeys: Set<string>;
  existingNameCityKeys: Set<string>;
  seenPhoneCityKeys: Set<string>;
  seenEmailCityKeys: Set<string>;
  seenNameCityKeys: Set<string>;
}): ImportPreviewRow {
  const issues: string[] = [];
  const cityScope = normalizedRow.city || normalizedRow.state;
  const phoneCityKey = normalizeText(normalizedRow.phone)
    ? buildLookupKey(normalizedRow.phone, cityScope)
    : "";
  const emailCityKey = normalizeText(normalizedRow.email)
    ? buildLookupKey(normalizedRow.email, cityScope)
    : "";
  const nameCityKey = normalizeText(normalizedRow.name)
    ? buildLookupKey(normalizedRow.name, cityScope)
    : "";

  if (!normalizeText(normalizedRow.name)) {
    issues.push("Name is required.");
  }

  if (!normalizeText(normalizedRow.category)) {
    issues.push("Category is required.");
  }

  if (!normalizeText(normalizedRow.city) && !normalizeText(normalizedRow.state)) {
    issues.push("City or state is required.");
  }

  if (!normalizeText(normalizedRow.phone) && !normalizeText(normalizedRow.email)) {
    issues.push("At least one contact field (phone or email) is required.");
  }

  let duplicateReason: string | null = null;

  if (
    (phoneCityKey && (existingPhoneCityKeys.has(phoneCityKey) || seenPhoneCityKeys.has(phoneCityKey))) ||
    (emailCityKey && (existingEmailCityKeys.has(emailCityKey) || seenEmailCityKeys.has(emailCityKey))) ||
    (nameCityKey && (existingNameCityKeys.has(nameCityKey) || seenNameCityKeys.has(nameCityKey)))
  ) {
    duplicateReason = "A similar listing with the same contact or name already exists for this city/state.";
  }

  if (phoneCityKey) seenPhoneCityKeys.add(phoneCityKey);
  if (emailCityKey) seenEmailCityKeys.add(emailCityKey);
  if (nameCityKey) seenNameCityKeys.add(nameCityKey);

  return {
    rowNumber: sourceRow.rowNumber,
    status: issues.length > 0 ? "error" : duplicateReason ? "duplicate" : "ready",
    issues,
    duplicateReason,
    source: sourceRow.values,
    normalized: normalizedRow,
  };
}

export async function buildImportPreview({
  file,
  fileName,
  defaultCategory = "",
  defaultProfileType = "BUSINESS",
  categoryFilter = "",
  existingListings = [],
}: {
  file: File;
  fileName?: string;
  defaultCategory?: string;
  defaultProfileType?: string;
  categoryFilter?: string;
  existingListings?: Array<{
    slug: string;
    phone: string;
    email?: string | null;
    city: string;
    state?: string | null;
    name: string;
  }>;
}) {
  const importedAt = new Date().toISOString();
  const { detectedHeaders, rows: sourceRows } = await parseSourceRows(file);
  const headerMap = buildHeaderMap(detectedHeaders);
  const existingSlugs = new Set(
    existingListings.map((listing) => generateBusinessSlug(listing.slug || listing.name)).filter(Boolean),
  );
  const existingPhoneCityKeys = new Set(
    existingListings.map((listing) => buildLookupKey(cleanPhoneNumber(listing.phone), listing.city || listing.state)),
  );
  const existingEmailCityKeys = new Set(
    existingListings.map((listing) => buildLookupKey(listing.email, listing.city || listing.state)),
  );
  const existingNameCityKeys = new Set(
    existingListings.map((listing) => buildLookupKey(listing.name, listing.city || listing.state)),
  );
  const seenPhoneCityKeys = new Set<string>();
  const seenEmailCityKeys = new Set<string>();
  const seenNameCityKeys = new Set<string>();
  const normalizedCategoryFilter = normalizeText(categoryFilter).toLowerCase();

  const previewRows = sourceRows
    .map((sourceRow) =>
      buildPreviewRow({
        sourceRow,
        normalizedRow: buildNormalizedImportListing({
          sourceRow,
          headerMap,
          fileName: fileName ?? file.name,
          defaultCategory,
          defaultProfileType,
          importedAt,
          existingSlugs,
        }),
        existingPhoneCityKeys,
        existingEmailCityKeys,
        existingNameCityKeys,
        seenPhoneCityKeys,
        seenEmailCityKeys,
        seenNameCityKeys,
      }),
    )
    .filter((row) =>
      !normalizedCategoryFilter ||
      row.normalized.category.trim().toLowerCase() === normalizedCategoryFilter,
    );

  const fileLevelClassification = classifyImportContext({
    fileName: fileName ?? file.name,
    defaultCategory,
  });

  return {
    fileName: fileName ?? file.name,
    detectedHeaders,
    rows: previewRows,
    classification: {
      category: fileLevelClassification.category,
      subcategory: fileLevelClassification.subcategory,
      profileType: fileLevelClassification.profileType,
      city: fileLevelClassification.city,
      state: fileLevelClassification.state,
    },
    summary: {
      totalRows: previewRows.length,
      readyRows: previewRows.filter((row) => row.status === "ready").length,
      duplicateRows: previewRows.filter((row) => row.status === "duplicate").length,
      errorRows: previewRows.filter((row) => row.status === "error").length,
    },
  } satisfies ImportPreviewResult;
}

export function buildImportErrorCsv(rows: ImportPreviewRow[]) {
  const headers = ["row_number", "status", "issues", "duplicate_reason", "name", "category", "city", "state", "phone", "email"];
  const lines = [
    headers.join(","),
    ...rows.map((row) =>
      [
        row.rowNumber,
        row.status,
        row.issues.join(" | "),
        row.duplicateReason ?? "",
        row.normalized.name,
        row.normalized.category,
        row.normalized.city,
        row.normalized.state ?? "",
        row.normalized.phone,
        row.normalized.email ?? "",
      ]
        .map((value) => `"${String(value).replace(/"/g, '""')}"`)
        .join(","),
    ),
  ];

  return lines.join("\n");
}
