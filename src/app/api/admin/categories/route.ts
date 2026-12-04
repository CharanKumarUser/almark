import { NextResponse, type NextRequest } from "next/server";
import { createAdminForbiddenResponse, requireAdminApiAuth } from "../_utils";
import type { AdminRole } from "@/src/lib/admin-auth";
import {
  createPlatformCategory,
  fetchPlatformCategories,
} from "@/src/lib/supabase-admin-platform";

export const runtime = "nodejs";

const MANAGE_ROLES: readonly AdminRole[] = ["OWNER"];

export async function GET(request: NextRequest) {
  const { response } = await requireAdminApiAuth(request, MANAGE_ROLES);

  if (response) {
    return response;
  }

  try {
    const categories = await fetchPlatformCategories();
    return NextResponse.json({ categories });
  } catch (error) {
    return NextResponse.json(
      {
        message:
          error instanceof Error ? error.message : "We couldn't load platform categories.",
      },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  const { access, response } = await requireAdminApiAuth(request, MANAGE_ROLES);

  if (response) {
    return response;
  }

  if (!access || !MANAGE_ROLES.includes(access.role)) {
    return createAdminForbiddenResponse();
  }

  try {
    const payload = (await request.json()) as {
      name?: string;
      slug?: string;
      description?: string;
      profileType?: string;
      aliases?: string[];
    };

    if (!payload.name?.trim() || !payload.slug?.trim()) {
      return NextResponse.json({ message: "Name and slug are required." }, { status: 400 });
    }

    const created = await createPlatformCategory({
      name: payload.name.trim(),
      slug: payload.slug.trim().toLowerCase(),
      description: payload.description,
      profileType: payload.profileType,
      aliases: payload.aliases,
    });

    return NextResponse.json({ category: created }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      {
        message:
          error instanceof Error ? error.message : "We couldn't create this category.",
      },
      { status: 500 },
    );
  }
}

