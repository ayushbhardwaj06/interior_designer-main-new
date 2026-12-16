"use server";

import { UTApi } from "uploadthing/server";

import { Session } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { GalleryImage, MediaFile } from "@/schemas/mediaSchema";

const utapi = new UTApi();

/** Safety cap so a huge library never streams an unbounded payload. */
const MAX_FILES = 100;

const IMAGE_EXTENSIONS = new Set([
  "avif",
  "gif",
  "jpeg",
  "jpg",
  "png",
  "svg",
  "webp",
]);

function isImageName(name: string): boolean {
  const dot = name.lastIndexOf(".");
  return dot > 0 && IMAGE_EXTENSIONS.has(name.slice(dot + 1).toLowerCase());
}

function assertValidKey(key: unknown): string {
  if (typeof key !== "string" || key.trim() === "" || key.length > 512) {
    throw new Error("Invalid file key.");
  }
  return key.trim();
}

async function requireAdmin(): Promise<void> {
  const session = await Session();

  if (!session || session.user.role !== "ADMIN") {
    throw new Error("You are not authorised to manage media files.");
  }
}

/**
 * List media already uploaded through UploadThing, newest first, with public
 * URLs resolved for display/copying in the dashboard library.
 */
export async function getMediaFiles(): Promise<MediaFile[]> {
  await requireAdmin();

  const { files } = await utapi.listFiles({ limit: MAX_FILES });

  if (files.length === 0) return [];

  const { data } = await utapi.getFileUrls(files.map((file) => file.key));
  const urlByKey = new Map(data.map((entry) => [entry.key, entry.url]));

  const marked = await prisma.galleryMedia.findMany({
    select: { key: true },
  });
  const galleryKeys = new Set(marked.map((entry) => entry.key));

  return files.map((file) => ({
    id: file.id,
    key: file.key,
    name: file.name,
    size: file.size,
    status: file.status,
    uploadedAt: new Date(file.uploadedAt).toISOString(),
    url: urlByKey.get(file.key) ?? "",
    isGallery: galleryKeys.has(file.key),
  }));
}

/**
 * Mark/unmark one uploaded image for the public gallery. The mark itself
 * lives in the `gallery_media` table (keyed by the UploadThing file key);
 * the file stays in UploadThing storage either way.
 */
export async function toggleGalleryMedia(
  key: string,
  isGallery: boolean,
): Promise<{ success: true; key: string; isGallery: boolean }> {
  await requireAdmin();
  const cleanKey = assertValidKey(key);

  if (isGallery) {
    await prisma.galleryMedia.upsert({
      where: { key: cleanKey },
      create: { key: cleanKey },
      update: {},
    });
  } else {
    await prisma.galleryMedia.deleteMany({ where: { key: cleanKey } });
  }

  return { success: true, key: cleanKey, isGallery };
}

/**
 * Public read for /gallery: marked images only, newest-marked first, with
 * UploadThing URLs resolved. No admin session needed; consumed via
 * `useGalleryImages` (TanStack).
 */
export async function getGalleryImages(): Promise<GalleryImage[]> {
  const marked = await prisma.galleryMedia.findMany({
    orderBy: { createdAt: "desc" },
    select: { key: true },
  });

  if (marked.length === 0) return [];

  const { files } = await utapi.listFiles({ limit: MAX_FILES });
  const byKey = new Map(
    files
      .filter((file) => isImageName(file.name))
      .map((file) => [file.key, file]),
  );
  const ordered = marked
    .map((entry) => byKey.get(entry.key))
    .filter((file) => file !== undefined);

  if (ordered.length === 0) return [];

  const { data } = await utapi.getFileUrls(ordered.map((file) => file.key));
  const urlByKey = new Map(data.map((entry) => [entry.key, entry.url]));

  return ordered
    .map((file) => ({
      key: file.key,
      name: file.name,
      url: urlByKey.get(file.key) ?? "",
      uploadedAt: new Date(file.uploadedAt).toISOString(),
    }))
    .filter((image) => image.url !== "");
}

/** Delete one uploaded file from UploadThing storage. */
export async function deleteMediaFile(key: string): Promise<{ success: true }> {
  await requireAdmin();

  if (typeof key !== "string" || key.trim() === "" || key.length > 512) {
    throw new Error("Invalid file key.");
  }

  const result = await utapi.deleteFiles(key.trim());

  if (!result.success) {
    throw new Error("Could not delete that file. Please try again.");
  }

  await prisma.galleryMedia.deleteMany({ where: { key: key.trim() } });

  return { success: true };
}
