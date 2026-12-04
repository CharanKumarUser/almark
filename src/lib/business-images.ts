export const BUSINESS_IMAGE_FALLBACK_URL =
  "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=1200&q=80";

export const MAX_BUSINESS_IMAGES = 5;
export const MAX_BUSINESS_IMAGE_SIZE_BYTES = 3 * 1024 * 1024;
export const BUSINESS_IMAGE_ACCEPT = "image/jpeg,image/png,image/webp,.jfif";

const SUPPORTED_BUSINESS_IMAGE_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const SUPPORTED_BUSINESS_IMAGE_EXTENSIONS = new Set(["jpg", "jpeg", "jfif", "png", "webp"]);
const MIME_EXTENSION_MAP: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

function sanitizeStorageSegment(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9.-]+/g, "-")
    .replace(/-{2,}/g, "-")
    .replace(/^-+|-+$/g, "");
}

function getFileExtension(fileName: string) {
  const cleaned = fileName.trim().toLowerCase();
  const extensionIndex = cleaned.lastIndexOf(".");

  if (extensionIndex === -1) {
    return "";
  }

  return cleaned.slice(extensionIndex + 1);
}

function getNormalizedExtension(fileName: string, mimeType: string) {
  const mimeExtension = MIME_EXTENSION_MAP[mimeType];

  if (mimeExtension) {
    return mimeExtension;
  }

  const fileExtension = getFileExtension(fileName);

  if (fileExtension === "jpeg" || fileExtension === "jfif") {
    return "jpg";
  }

  return SUPPORTED_BUSINESS_IMAGE_EXTENSIONS.has(fileExtension) ? fileExtension : "jpg";
}

function isSupportedBusinessImageExtension(fileName: string) {
  return SUPPORTED_BUSINESS_IMAGE_EXTENSIONS.has(getFileExtension(fileName));
}

function isLikelyUnsupportedPhoneImage(fileName: string, mimeType: string) {
  const normalizedFileName = fileName.trim().toLowerCase();
  return (
    mimeType === "image/heic" ||
    mimeType === "image/heif" ||
    normalizedFileName.endsWith(".heic") ||
    normalizedFileName.endsWith(".heif")
  );
}

export function buildBusinessStorageFileName(fileName: string, mimeType: string) {
  const stemSource = fileName.replace(/\.[^.]+$/, "");
  const sanitizedStem = sanitizeStorageSegment(stemSource) || "business-image";
  const normalizedExtension = getNormalizedExtension(fileName, mimeType);

  return `${sanitizedStem}.${normalizedExtension}`;
}

export function getBusinessImageValidationError({
  files,
  requireAtLeastOne = true,
  currentImageCount = 0,
}: {
  files: Array<Pick<File, "name" | "size" | "type">>;
  requireAtLeastOne?: boolean;
  currentImageCount?: number;
}) {
  if (requireAtLeastOne && files.length === 0) {
    return "Upload at least one business image.";
  }

  if (files.length === 0) {
    return null;
  }

  if (currentImageCount + files.length > MAX_BUSINESS_IMAGES) {
    return `Upload up to ${MAX_BUSINESS_IMAGES} images only.`;
  }

  for (const file of files) {
    const mimeType = file.type.trim().toLowerCase();

    if (isLikelyUnsupportedPhoneImage(file.name, mimeType)) {
      return "HEIC and HEIF photos are not supported yet. Convert the image to JPG, PNG, or WebP before uploading.";
    }

    if (
      (!mimeType || !SUPPORTED_BUSINESS_IMAGE_MIME_TYPES.has(mimeType)) &&
      !isSupportedBusinessImageExtension(file.name)
    ) {
      return "Use JPG, PNG, or WebP images only for reliable display across phones and desktops.";
    }

    if (file.size > MAX_BUSINESS_IMAGE_SIZE_BYTES) {
      return "Each image must be 3 MB or smaller so it loads reliably on mobile and larger displays.";
    }
  }

  return null;
}
