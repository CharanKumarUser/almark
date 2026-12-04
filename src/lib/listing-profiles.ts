export const LISTING_PROFILE_TYPES = [
  "BUSINESS",
  "FREELANCER",
  "CONSULTANT",
  "ENGINEER",
  "NGO",
  "REAL_ESTATE_AGENT",
  "SERVICE",
  "EDUCATION_PROVIDER",
  "CONTRACTOR",
  "AGENCY",
] as const;

export type ListingProfileType = (typeof LISTING_PROFILE_TYPES)[number];

export const LISTING_VERIFICATION_STATUSES = [
  "UNVERIFIED",
  "PENDING",
  "VERIFIED",
] as const;

export type ListingVerificationStatus = (typeof LISTING_VERIFICATION_STATUSES)[number];

export const LISTING_SOURCE_TYPES = ["MANUAL", "IMPORT", "ADMIN", "OWNER"] as const;

export type ListingSourceType = (typeof LISTING_SOURCE_TYPES)[number];

export const listingProfileTypeLabels: Record<ListingProfileType, string> = {
  BUSINESS: "Business",
  FREELANCER: "Freelancer",
  CONSULTANT: "Consultant",
  ENGINEER: "Engineer",
  NGO: "NGO",
  REAL_ESTATE_AGENT: "Real estate agent",
  SERVICE: "Service provider",
  EDUCATION_PROVIDER: "Education provider",
  CONTRACTOR: "Contractor",
  AGENCY: "Agency",
};

export function normalizeListingProfileType(
  value: string | null | undefined,
): ListingProfileType {
  const normalizedValue = value?.trim().toUpperCase().replace(/\s+/g, "_");

  switch (normalizedValue) {
    case "FREELANCER":
    case "CONSULTANT":
    case "ENGINEER":
    case "NGO":
    case "REAL_ESTATE_AGENT":
    case "SERVICE":
    case "EDUCATION_PROVIDER":
    case "CONTRACTOR":
    case "AGENCY":
      return normalizedValue;
    case "BUSINESS":
    default:
      return "BUSINESS";
  }
}

export function normalizeListingVerificationStatus(
  value: string | null | undefined,
): ListingVerificationStatus {
  switch (value?.trim().toUpperCase()) {
    case "PENDING":
      return "PENDING";
    case "VERIFIED":
      return "VERIFIED";
    case "UNVERIFIED":
    default:
      return "UNVERIFIED";
  }
}

export function normalizeListingSourceType(
  value: string | null | undefined,
): ListingSourceType {
  switch (value?.trim().toUpperCase()) {
    case "IMPORT":
      return "IMPORT";
    case "ADMIN":
      return "ADMIN";
    case "OWNER":
      return "OWNER";
    case "MANUAL":
    default:
      return "MANUAL";
  }
}

export function getListingProfileTypeLabel(value: string | null | undefined) {
  return listingProfileTypeLabels[normalizeListingProfileType(value)];
}
