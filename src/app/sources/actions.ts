"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { prisma } from "@/lib/db";
import { cacheTags } from "@/lib/page-data";
import {
  buildSourcePresetCreateInput,
  dedupeSourcePresetsByUrl,
  realSourcePresets
} from "@/lib/sources/presets";
import {
  parseSourceFormInput,
  sourceFormDataToInput,
  type SourceFormInput
} from "@/lib/sources/validation";

import type { SourceActionState } from "./source-action-state";

function validationErrorState(error: z.ZodError<SourceFormInput>): SourceActionState {
  return {
    status: "error",
    message: "请检查来源表单中的字段。",
    fieldErrors: error.flatten().fieldErrors
  };
}

function unknownErrorState(): SourceActionState {
  return {
    status: "error",
    message: "保存来源失败，请稍后重试。"
  };
}

function buildSourceData(input: SourceFormInput): SourceFormInput {
  return {
    name: input.name,
    url: input.url,
    type: input.type,
    dataOrigin: input.dataOrigin,
    credibilityScore: input.credibilityScore,
    syncStatus: input.enabled ? input.syncStatus : "DISABLED",
    enabled: input.enabled,
    coverageSectors: input.coverageSectors,
    coverageTags: input.coverageTags,
    primaryUse: input.primaryUse
  };
}

export async function createSourceAction(
  _previousState: SourceActionState,
  formData: FormData
): Promise<SourceActionState> {
  const parsed = parseWithState(formData);
  if (!parsed.success) return parsed.state;

  try {
    await prisma.source.create({
      data: buildSourceData(parsed.data)
    });
  } catch {
    return unknownErrorState();
  }

  revalidatePath("/sources");
  revalidateTag(cacheTags.sources);
  redirect("/sources");
}

export async function updateSourceAction(
  sourceId: string,
  _previousState: SourceActionState,
  formData: FormData
): Promise<SourceActionState> {
  const parsed = parseWithState(formData);
  if (!parsed.success) return parsed.state;

  try {
    await prisma.source.update({
      where: { id: sourceId },
      data: buildSourceData(parsed.data)
    });
  } catch {
    return unknownErrorState();
  }

  revalidatePath("/sources");
  revalidateTag(cacheTags.sources);
  redirect("/sources");
}

export async function setSourceEnabledAction(
  sourceId: string,
  enabled: boolean
): Promise<void> {
  await prisma.source.update({
    where: { id: sourceId },
    data: {
      enabled,
      syncStatus: enabled ? "ACTIVE" : "DISABLED"
    }
  });

  revalidatePath("/sources");
  revalidateTag(cacheTags.sources);
}

export async function installRealSourcePresetsAction(): Promise<void> {
  const existingSources = await prisma.source.findMany({
    select: {
      url: true
    }
  });
  const presetsToCreate = dedupeSourcePresetsByUrl(
    realSourcePresets,
    existingSources.map((source) => source.url)
  );

  if (presetsToCreate.length > 0) {
    await prisma.source.createMany({
      data: presetsToCreate.map(buildSourcePresetCreateInput),
      skipDuplicates: true
    });
  }

  revalidatePath("/sources");
  revalidatePath("/scout");
  revalidateTag(cacheTags.sources);
  revalidateTag(cacheTags.scout);
  redirect(`/sources?dataOrigin=REAL&presetImport=${presetsToCreate.length}`);
}

type ParseResult =
  | Readonly<{ success: true; data: SourceFormInput }>
  | Readonly<{ success: false; state: SourceActionState }>;

function parseWithState(formData: FormData): ParseResult {
  try {
    return {
      success: true,
      data: parseSourceFormInput(sourceFormDataToInput(formData))
    };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        success: false,
        state: validationErrorState(error)
      };
    }

    return {
      success: false,
      state: unknownErrorState()
    };
  }
}
