import { NextResponse, type NextRequest } from "next/server";
import { createAdminForbiddenResponse, requireAdminApiAuth } from "../../_utils";
import type { AdminRole } from "@/src/lib/admin-auth";
import type { ImportPreviewRow } from "@/src/lib/bulk-import";
import { commitImportBatch } from "@/src/lib/supabase-admin-platform";
import {
  createBusinessesInSupabase,
  createBusinessInSupabase,
  deleteBusinessesBySlugsInSupabase,
  fetchBusinessesForDuplicateCheck,
} from "@/src/lib/supabase-businesses";

export const runtime = "nodejs";

const ADMIN_IMPORT_ROLES: readonly AdminRole[] = ["OWNER"];

function buildLookupKey(...parts: Array<string | null | undefined>) {
  return parts
    .map((part) => (part ?? "").trim().toLowerCase())
    .filter(Boolean)
    .join("::");
}

function isImportPreviewRow(value: unknown): value is ImportPreviewRow {
  return (
    typeof value === "object" &&
    value !== null &&
    "rowNumber" in value &&
    "normalized" in value
  );
}

export async function POST(request: NextRequest) {
  const { access, response } = await requireAdminApiAuth(request);

  if (response) {
    return response;
  }

  if (!access || !ADMIN_IMPORT_ROLES.includes(access.role)) {
    return createAdminForbiddenResponse();
  }

  try {
    const payload = (await request.json().catch(() => null)) as
      | {
          rows?: unknown;
          batchId?: string;
          rollbackOnFailure?: boolean;
        }
      | null;
    const rows = Array.isArray(payload?.rows)
      ? payload.rows.filter((row): row is ImportPreviewRow => isImportPreviewRow(row))
      : [];

    if (rows.length === 0) {
      return NextResponse.json(
        {
          message: "Choose at least one ready row before starting import.",
        },
        { status: 400 },
      );
    }

    const candidateSlugs = rows.map((row) => row.normalized.slug.toLowerCase());
    const candidatePhones = rows.map((row) => row.normalized.phone).filter(Boolean);
    const candidateEmails = rows
      .map((row) => row.normalized.email)
      .filter((email): email is string => Boolean(email));
    const existingListings = await fetchBusinessesForDuplicateCheck({
      slugs: candidateSlugs,
      phones: candidatePhones,
      emails: candidateEmails,
    });
    const existingSlugs = new Set(existingListings.map((listing) => listing.slug.toLowerCase()));
    const existingPhoneCityKeys = new Set(
      existingListings.map((listing) => buildLookupKey(listing.phone, listing.city || listing.state)),
    );
    const existingEmailCityKeys = new Set(
      existingListings.map((listing) => buildLookupKey(listing.email, listing.city || listing.state)),
    );
    const createdRows: Array<{ rowNumber: number; slug: string; name: string }> = [];
    const skippedRows: Array<{ rowNumber: number; reason: string; slug: string }> = [];
    const failedRows: Array<{ rowNumber: number; reason: string; slug: string }> = [];
    const rowsToInsert: ImportPreviewRow[] = [];

    for (const row of rows) {
      const listing = row.normalized;
      const phoneCityKey = buildLookupKey(listing.phone, listing.city || listing.state);
      const emailCityKey = buildLookupKey(listing.email, listing.city || listing.state);

      if (
        existingSlugs.has(listing.slug.toLowerCase()) ||
        (phoneCityKey && existingPhoneCityKeys.has(phoneCityKey)) ||
        (emailCityKey && existingEmailCityKeys.has(emailCityKey))
      ) {
        skippedRows.push({
          rowNumber: row.rowNumber,
          reason: "Already exists.",
          slug: listing.slug,
        });
        continue;
      }

      rowsToInsert.push(row);
      existingSlugs.add(listing.slug.toLowerCase());
      if (phoneCityKey) existingPhoneCityKeys.add(phoneCityKey);
      if (emailCityKey) existingEmailCityKeys.add(emailCityKey);
    }

    const rollbackCreatedRows = async () => {
      if (!payload?.rollbackOnFailure || createdRows.length === 0) {
        return 0;
      }

      const deletedRows = await deleteBusinessesBySlugsInSupabase(createdRows.map((row) => row.slug));
      createdRows.splice(0, createdRows.length);
      return deletedRows;
    };

    try {
      const createdBusinesses = await createBusinessesInSupabase(rowsToInsert.map((row) => row.normalized));
      createdRows.push(
        ...rowsToInsert.map((row, index) => ({
          rowNumber: row.rowNumber,
          slug: createdBusinesses[index]?.slug ?? row.normalized.slug,
          name: createdBusinesses[index]?.name ?? row.normalized.name,
        })),
      );
    } catch {
      for (const row of rowsToInsert) {
        const listing = row.normalized;

        try {
          await createBusinessInSupabase({
            name: listing.name,
            slug: listing.slug,
            profileType: listing.profileType,
            category: listing.category,
            subcategory: listing.subcategory ?? null,
            state: listing.state ?? null,
            city: listing.city,
            area: listing.area,
            address: listing.address,
            phone: listing.phone,
            whatsapp: listing.whatsapp ?? null,
            email: listing.email ?? null,
            description: listing.description,
            imageUrl: listing.imageUrl,
            openingTime: listing.openingTime,
            closingTime: listing.closingTime,
            skills: listing.skills,
            specialization: listing.specialization ?? null,
            functionalArea: listing.functionalArea ?? null,
            industry: listing.industry ?? null,
            tags: listing.tags,
            experienceYears: listing.experienceYears ?? null,
            verificationStatus: listing.verificationStatus,
            sourceType: listing.sourceType,
            importedAt: listing.importedAt,
            resumeTitle: listing.resumeTitle ?? null,
            contactPerson: listing.contactPerson ?? null,
            rating: listing.rating,
            planType: listing.planType,
          });
        } catch (error) {
          failedRows.push({
            rowNumber: row.rowNumber,
            reason: error instanceof Error ? error.message : "We couldn't import this listing.",
            slug: listing.slug,
          });
          continue;
        }

        createdRows.push({
          rowNumber: row.rowNumber,
          slug: listing.slug,
          name: listing.name,
        });
      }
    }

    const rolledBackRows = failedRows.length > 0 ? await rollbackCreatedRows() : 0;

    if (payload?.batchId) {
      await commitImportBatch(payload.batchId, {
        insertedRows: createdRows.length,
        failedRows: failedRows.length + skippedRows.length,
      });
    }

    return NextResponse.json({
      createdRows,
      skippedRows,
      failedRows,
      summary: {
        attemptedRows: rows.length,
        insertedRows: createdRows.length,
        skippedRows: skippedRows.length,
        failedRows: failedRows.length,
        rolledBackRows,
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        message:
          error instanceof Error
            ? error.message
            : "We couldn't complete this import batch right now.",
      },
      { status: 500 },
    );
  }
}
