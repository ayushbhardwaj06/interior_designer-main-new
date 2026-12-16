"use client";

import { toast } from "sonner";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  deleteMediaFile,
  getGalleryImages,
  getMediaFiles,
  toggleGalleryMedia,
} from "@/actions/mediaAction";
import type { GalleryImage, MediaFile } from "@/schemas/mediaSchema";

export const mediaQueryKey = ["media"] as const;

/**
 * Media library query — the read side of the media feature, mirroring
 * `useContacts` in `hooks/use-contact.ts`. Keep data hooks here, not in
 * page components.
 */
export function useMediaFiles() {
  return useQuery<MediaFile[]>({
    queryKey: mediaQueryKey,
    queryFn: getMediaFiles,
    staleTime: 10_000,
    retry: 1,
  });
}

/**
 * Public gallery images for /gallery — cached client-side and refetched
 * when stale, so marking/unmarking in the dashboard shows up without a
 * hard page refresh.
 */
export const publicGalleryQueryKey = ["public-gallery"] as const;

export function useGalleryImages() {
  return useQuery<GalleryImage[]>({
    queryKey: publicGalleryQueryKey,
    queryFn: getGalleryImages,
    staleTime: 60_000,
    retry: 1,
  });
}

/** Mark/unmark one image for the public gallery. Toasts + invalidation live here. */
export function useToggleGalleryMedia(onToggled?: () => void) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ key, isGallery }: { key: string; isGallery: boolean }) =>
      toggleGalleryMedia(key, isGallery),
    onSuccess: (result) => {
      toast.success(
        result.isGallery ? "Added to gallery" : "Removed from gallery",
      );
      void queryClient.invalidateQueries({ queryKey: mediaQueryKey });
      void queryClient.invalidateQueries({ queryKey: publicGalleryQueryKey });
      onToggled?.();
    },
    onError: (error) => {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not update the gallery. Please try again.",
      );
    },
  });
}

/** Invalidate the media library cache (e.g. after an UploadThing upload). */
export function useInvalidateMedia() {
  const queryClient = useQueryClient();

  return () =>
    queryClient.invalidateQueries({ queryKey: mediaQueryKey });
}

/**
 * Delete mutation for one uploaded file. Toasts + cache invalidation live
 * here so screens only render state; `onDeleted` lets a screen reset its
 * own UI (e.g. clearing a confirm-delete prompt).
 */
export function useDeleteMediaFile(onDeleted?: () => void) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (key: string) => deleteMediaFile(key),
    onSuccess: () => {
      toast.success("File deleted");
      void queryClient.invalidateQueries({ queryKey: mediaQueryKey });
      void queryClient.invalidateQueries({ queryKey: publicGalleryQueryKey });
      onDeleted?.();
    },
    onError: (error) => {
      toast.error(
        error instanceof Error ? error.message : "Could not delete that file.",
      );
    },
  });
}
