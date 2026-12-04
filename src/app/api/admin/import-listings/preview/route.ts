import { NextResponse, type NextRequest } from "next/server";
import { createAdminForbiddenResponse, requireAdminApiAuth } from "../../_utils";
import type { AdminRole } from "@/src/lib/admin-auth";
import { buildImportPreview } from "@/src/lib/bulk-import";

export const runtime = "nodejs";

const ADMIN_IMPORT_ROLES: readonly AdminRole[] = ["OWNER"];

export async function POST(request: NextRequest) {
  const { access, response } = await requireAdminApiAuth(request);

  if (!access || !ADMIN_IMPORT_ROLES.includes(access.role)) {
    if (response) {
      return response;
    }
    return createAdminForbiddenResponse();
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const defaultCategory = typeof formData.get("defaultCategory") === "string"
      ? String(formData.get("defaultCategory"))
      : "";
    const categoryFilter = typeof formData.get("categoryFilter") === "string"
      ? String(formData.get("categoryFilter"))
      : "";

    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json(
        {
          message: "Upload a CSV or XLSX file before previewing imports.",
        },
        { status: 400 },
      );
    }

    const preview = await buildImportPreview({
      file,
      defaultCategory,
      categoryFilter,
    });

    return NextResponse.json(preview);
  } catch (error) {
    return NextResponse.json(
      {
        message:
          error instanceof Error
            ? error.message
            : "We couldn't preview this import file right now.",
      },
      { status: 500 },
    );
  }
}
