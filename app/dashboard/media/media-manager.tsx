"use client";

import { useRef, useState, type DragEvent } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  PiArrowUpRight,
  PiArrowsClockwise,
  PiCheck,
  PiCloudArrowUp,
  PiCopy,
  PiFile,
  PiFilePdf,
  PiImages,
  PiPlay,
  PiTrash,
  PiWarningCircle,
} from "react-icons/pi";

import type { MediaFile } from "@/schemas/mediaSchema";
import {
  useDeleteMediaFile,
  useInvalidateMedia,
  useMediaFiles,
  useToggleGalleryMedia,
} from "@/hooks/use-media";
import { useUploadThing } from "@/lib/uploadthing";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const IMAGE_EXTENSIONS = new Set([
  "avif",
  "gif",
  "jpeg",
  "jpg",
  "png",
  "svg",
  "webp",
]);
const VIDEO_EXTENSIONS = new Set(["mov", "mp4", "webm"]);

function fileExtension(name: string) {
  const dot = name.lastIndexOf(".");
  return dot > 0 ? name.slice(dot + 1).toLowerCase() : "";
}

function fileKind(file: MediaFile): "image" | "video" | "pdf" | "file" {
  const extension = fileExtension(file.name);

  if (IMAGE_EXTENSIONS.has(extension)) return "image";
  if (VIDEO_EXTENSIONS.has(extension)) return "video";
  if (extension === "pdf") return "pdf";

  return "file";
}

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

const MAX_FILE_SIZE_BYTES = 16 * 1024 * 1024;

const uploadedAtFormatter = new Intl.DateTimeFormat("en-IN", {
  day: "2-digit",
  month: "short",
  year: "numeric",
});

export default function MediaManager() {
  const [confirmKey, setConfirmKey] = useState<string | null>(null);
  const [isDragActive, setIsDragActive] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const invalidateMedia = useInvalidateMedia();

  const { data, isPending, isError, isFetching, refetch } = useMediaFiles();

  const deleteMutation = useDeleteMediaFile(() => setConfirmKey(null));
  const toggleGalleryMutation = useToggleGalleryMedia();

  const { startUpload, isUploading } = useUploadThing("mediaUploader", {
    onClientUploadComplete: (uploaded) => {
      toast.success(
        uploaded.length === 1
          ? "File uploaded"
          : `${uploaded.length} files uploaded`,
      );
      void invalidateMedia();
    },
    onUploadError: (error) => {
      toast.error(error.message || "Upload failed. Please try again.");
    },
    onUploadProgress: (progress) => {
      setUploadProgress(progress);
    },
  });

  async function handleFiles(fileList: FileList | File[] | null) {
    if (!fileList || fileList.length === 0) return;

    const accepted = Array.from(fileList).filter((file) => {
      const isAccepted =
        file.type.startsWith("image/") ||
        file.type.startsWith("video/") ||
        file.type === "application/pdf";

      if (!isAccepted) {
        toast.error(`“${file.name}” is not an image, PDF or video.`);
        return false;
      }

      if (file.size > MAX_FILE_SIZE_BYTES) {
        toast.error(`“${file.name}” is larger than 16MB.`);
        return false;
      }

      return true;
    });

    if (accepted.length === 0) return;

    setUploadProgress(0);
    await startUpload(accepted);
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragActive(false);
    void handleFiles(event.dataTransfer.files);
  }

  async function copyUrl(url: string) {
    try {
      await navigator.clipboard.writeText(url);
      toast.success("File link copied");
    } catch {
      toast.error("Could not copy the link.");
    }
  }

  const files = data ?? [];

  return (
    <div className="flex flex-col gap-8">
      <div
        role="button"
        tabIndex={0}
        aria-label="Upload media files"
        onClick={() => fileInputRef.current?.click()}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            fileInputRef.current?.click();
          }
        }}
        onDragOver={(event) => {
          event.preventDefault();
          setIsDragActive(true);
        }}
        onDragLeave={() => setIsDragActive(false)}
        onDrop={handleDrop}
        className={cn(
          "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed bg-parchment/60 px-6 py-10 text-center transition-colors",
          isDragActive
            ? "border-brass bg-brass/10"
            : "border-ink/20 hover:border-brass/60",
        )}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*,.pdf,video/*"
          className="sr-only"
          aria-hidden="true"
          tabIndex={-1}
          onChange={(event) => {
            void handleFiles(event.target.files);
            event.target.value = "";
          }}
        />
        <PiCloudArrowUp
          className="size-12 text-brass"
          aria-hidden="true"
        />
        <p className="mt-2 text-base font-medium text-ink">
          Drag photos &amp; files here
        </p>
        <p className="text-sm text-muted-foreground">
          Images, PDF or video · up to 16MB each
        </p>
        <Button
          type="button"
          disabled={isUploading}
          onClick={(event) => {
            event.stopPropagation();
            fileInputRef.current?.click();
          }}
        >
          {isUploading
            ? `Uploading… ${Math.round(uploadProgress)}%`
            : "Choose files"}
        </Button>
        {isUploading ? (
          <div
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(uploadProgress)}
            className="mt-4 h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-ink/10"
          >
            <div
              className="h-full rounded-full bg-brass transition-[width] duration-200"
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
        ) : null}
      </div>

      <section aria-labelledby="media-library-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2
            id="media-library-heading"
            className="font-display text-2xl tracking-[-0.01em] text-ink"
          >
            Media library
            {data ? (
              <span className="ml-2 text-sm font-normal text-muted-foreground">
                {files.length} {files.length === 1 ? "file" : "files"}
              </span>
            ) : null}
          </h2>

          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isFetching}
            aria-label="Refresh media library"
          >
            <PiArrowsClockwise
              aria-hidden="true"
              className={cn(isFetching && "animate-spin")}
            />
            Refresh
          </Button>
        </div>

        {isPending ? (
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, index) => (
              <div
                key={index}
                className="overflow-hidden rounded-2xl border border-ink/10 bg-parchment/60"
              >
                <Skeleton className="aspect-[4/3] w-full rounded-none" />
                <div className="flex flex-col gap-2 p-4">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : isError ? (
          <div className="mt-5 flex flex-col items-center gap-3 rounded-2xl border border-ink/10 bg-parchment/60 px-6 py-12 text-center">
            <span className="flex size-11 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <PiWarningCircle className="size-5" aria-hidden="true" />
            </span>
            <div>
              <p className="font-medium text-ink">Couldn&apos;t load the library</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Something went wrong while listing uploaded files.
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => refetch()}
              disabled={isFetching}
            >
              Try again
            </Button>
          </div>
        ) : files.length === 0 ? (
          <div className="mt-5 flex flex-col items-center gap-3 rounded-2xl border border-ink/10 bg-parchment/60 px-6 py-12 text-center">
            <span className="flex size-11 items-center justify-center rounded-full bg-sage/15 text-sage-deep">
              <PiImages className="size-5" aria-hidden="true" />
            </span>
            <div>
              <p className="font-medium text-ink">No media yet</p>
              <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                Uploaded photos and files will appear here with links you can
                copy into the website.
              </p>
            </div>
          </div>
        ) : (
          <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {files.map((file) => {
              const kind = fileKind(file);
              const isConfirming = confirmKey === file.key;

              return (
                <li
                  key={file.id}
                  className="overflow-hidden rounded-2xl border border-ink/10 bg-parchment/60"
                >
                  <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden bg-muted/40">
                    {kind === "image" && file.url ? (
                      // UploadThing URLs are remote; plain <img> avoids
                      // next/image remote-host configuration entirely.
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={file.url}
                        alt={file.name}
                        className="h-full w-full object-cover"
                        loading="lazy"
                      />
                    ) : kind === "video" && file.url ? (
                      <>
                        <video
                          src={file.url}
                          preload="metadata"
                          muted
                          playsInline
                          className="h-full w-full object-cover"
                        />
                        <span className="absolute flex size-11 items-center justify-center rounded-full bg-ink/60 text-cream">
                          <PiPlay className="ml-0.5 size-5" aria-hidden="true" />
                        </span>
                      </>
                    ) : kind === "pdf" ? (
                      <PiFilePdf
                        className="size-12 text-brass"
                        aria-hidden="true"
                      />
                    ) : (
                      <PiFile className="size-12 text-sage" aria-hidden="true" />
                    )}

                    {kind === "image" && file.isGallery ? (
                      <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-cream/90 px-2.5 py-1 text-[0.65rem] font-semibold text-ink shadow-sm backdrop-blur-sm">
                        <PiImages className="size-3.5 text-brass" aria-hidden="true" />
                        Gallery
                      </span>
                    ) : null}
                  </div>

                  <div className="p-4">
                    <p
                      className="truncate text-sm font-medium text-ink"
                      title={file.name}
                    >
                      {file.name}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {formatBytes(file.size)} ·{" "}
                      {uploadedAtFormatter.format(new Date(file.uploadedAt))}
                    </p>

                    <div className="mt-3.5 flex flex-wrap items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => copyUrl(file.url)}
                        disabled={!file.url}
                      >
                        <PiCopy aria-hidden="true" />
                        Copy link
                      </Button>

                      {kind === "image" ? (
                        <Button
                          variant={file.isGallery ? "default" : "outline"}
                          size="sm"
                          disabled={toggleGalleryMutation.isPending}
                          onClick={() =>
                            toggleGalleryMutation.mutate({
                              key: file.key,
                              isGallery: !file.isGallery,
                            })
                          }
                        >
                          {file.isGallery ? (
                            <PiCheck aria-hidden="true" />
                          ) : (
                            <PiImages aria-hidden="true" />
                          )}
                          {file.isGallery ? "In gallery" : "Add to gallery"}
                        </Button>
                      ) : null}

                      {file.url ? (
                        <Link
                          href={file.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Open ${file.name}`}
                          className={buttonVariants({
                            variant: "ghost",
                            size: "icon-sm",
                          })}
                        >
                          <PiArrowUpRight aria-hidden="true" />
                        </Link>
                      ) : null}

                      {isConfirming ? (
                        <Button
                          variant="destructive"
                          size="sm"
                          className="ml-auto"
                          disabled={deleteMutation.isPending}
                          onClick={() => deleteMutation.mutate(file.key)}
                        >
                          Confirm delete
                        </Button>
                      ) : (
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          className="ml-auto text-destructive hover:text-destructive"
                          aria-label={`Delete ${file.name}`}
                          onClick={() => setConfirmKey(file.key)}
                        >
                          <PiTrash aria-hidden="true" />
                        </Button>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        <p className="mt-5 text-xs leading-5 text-muted-foreground">
          Tip: copy a file link and paste it anywhere on the website — project
          photos, brochure PDFs, or a video on the About page. Use{" "}
          <strong className="font-medium text-ink">Add to gallery</strong> on
          an image to show it on the public Gallery page.
        </p>
      </section>
    </div>
  );
}
