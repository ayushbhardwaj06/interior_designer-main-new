import { createUploadthing, type FileRouter } from "uploadthing/next";
import { UploadThingError } from "uploadthing/server";

import { Session } from "@/lib/auth";

const f = createUploadthing();

/**
 * Media uploads for the studio dashboard (`/dashboard/media`).
 *
 * Photos, PDFs and videos up to 16MB each are accepted. Uploads are
 * admin-only: the dashboard layout already redirects non-admins, and the
 * UploadThing endpoint re-checks the session here because file routes are
 * callable from anywhere.
 */
export const ourFileRouter = {
  mediaUploader: f({
    image: {
      maxFileSize: "16MB",
      maxFileCount: 4,
    },
    pdf: {
      maxFileSize: "16MB",
      maxFileCount: 4,
    },
    video: {
      maxFileSize: "16MB",
      maxFileCount: 4,
    },
  })
    .middleware(async () => {
      const session = await Session();

      if (!session || session.user.role !== "ADMIN") {
        throw new UploadThingError("Unauthorized");
      }

      return { userId: session.user.id };
    })
    .onUploadComplete(async ({ metadata, file }) => {
      return { uploadedBy: metadata.userId, url: file.ufsUrl };
    }),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;
