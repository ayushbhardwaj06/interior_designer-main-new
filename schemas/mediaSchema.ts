/**
 * Media library contract shared by the server actions and the dashboard
 * client. Kept out of `"use server"` files (same pattern as the contact and
 * newsletter schemas) so types can live here serializably.
 */

export type MediaFile = {
  id: string;
  key: string;
  name: string;
  size: number;
  status: string;
  /** ISO timestamp string (server-action payloads must be serializable). */
  uploadedAt: string;
  url: string;
  /** Marked to appear on the public /gallery page. */
  isGallery: boolean;
};

/** One image on the public gallery (resolved URL, serializable). */
export type GalleryImage = {
  key: string;
  name: string;
  url: string;
  uploadedAt: string;
};
