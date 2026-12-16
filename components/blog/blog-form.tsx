"use client";

import { useCallback, useId, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PiPlus, PiSpinnerGap } from "react-icons/pi";

import { BlogRichTextEditor } from "@/components/blog/blog-rich-text-editor";
import {
  useCreateBlogPost,
  useUpdateBlogPost,
} from "@/hooks/use-blog";
import { useMediaFiles } from "@/hooks/use-media";
import { isEmptyHtml, storedContentToHtml } from "@/lib/blog-content";
import { slugify } from "@/schemas/categorySchema";
import type {
  BlogField,
  BlogRow,
  BlogStatus,
} from "@/schemas/blogSchema";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

type FormValues = {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage: string;
  status: BlogStatus;
};

const IMAGE_EXTENSIONS = new Set(["avif", "gif", "jpeg", "jpg", "png", "svg", "webp"]);

function valuesFromPost(post?: BlogRow | null): FormValues {
  if (!post) {
    return {
      title: "",
      slug: "",
      excerpt: "",
      content: "",
      coverImage: "",
      status: "Draft",
    };
  }

  return {
    title: post.title,
    slug: post.slug,
    excerpt: post.excerpt ?? "",
    // Legacy plain-text bodies become HTML here so the editor (and the
    // next save) work in one format; HTML bodies pass through as-is.
    content: storedContentToHtml(post.content),
    coverImage: post.coverImage ?? "",
    status: post.status,
  };
}

/**
 * Shared add/edit form for /dashboard/blog/new and
 * /dashboard/blog/[id]/edit. With `initialPost` it updates that post,
 * otherwise it creates a new one. Success toasts come from the hooks;
 * the callbacks below only navigate back to the list.
 */
export default function BlogForm({
  initialPost,
}: {
  initialPost?: BlogRow | null;
}) {
  const router = useRouter();
  const [values, setValues] = useState<FormValues>(() =>
    valuesFromPost(initialPost),
  );
  // Slug follows the title automatically until the user edits it by hand.
  const [slugAuto, setSlugAuto] = useState(true);
  const formId = useId();

  const { data: mediaFiles } = useMediaFiles();

  const imageFiles = useMemo(
    () =>
      (mediaFiles ?? []).filter((file) =>
        IMAGE_EXTENSIONS.has(file.name.split(".").pop()?.toLowerCase() ?? ""),
      ),
    [mediaFiles],
  );

  const goToList = useCallback(() => {
    router.push("/dashboard/blog");
  }, [router]);

  const createMutation = useCreateBlogPost(goToList);
  const updateMutation = useUpdateBlogPost(goToList);

  const activeMutation = initialPost ? updateMutation : createMutation;
  const fieldErrors = activeMutation.error?.fieldErrors ?? {};
  const errorFor = (field: BlogField) => fieldErrors[field];

  const update = (field: keyof FormValues, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
  };

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (activeMutation.isPending) return;

    const payload = {
      title: values.title.trim(),
      slug: values.slug.trim() || undefined,
      excerpt: values.excerpt.trim() || undefined,
      // "<p></p>" is Tiptap's empty document — send "" so the schema's
      // "Write something for this article" error shows instead.
      content: isEmptyHtml(values.content) ? "" : values.content.trim(),
      coverImage: values.coverImage.trim() || undefined,
      status: values.status,
    };

    if (initialPost) {
      updateMutation.mutate({ id: initialPost.id, input: payload });
    } else {
      createMutation.mutate(payload);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <div className="flex flex-col gap-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field data-invalid={Boolean(errorFor("title")) || undefined}>
            <FieldLabel htmlFor={`${formId}-title`}>Title *</FieldLabel>
            <Input
              id={`${formId}-title`}
              name="title"
              type="text"
              required
              minLength={2}
              maxLength={120}
              placeholder="e.g. 7 ways to make a small living room feel bigger"
              value={values.title}
              onChange={(event) => {
                const title = event.target.value;
                setValues((current) => ({
                  ...current,
                  title,
                  slug: slugAuto ? slugify(title) : current.slug,
                }));
              }}
              aria-invalid={Boolean(errorFor("title")) || undefined}
              aria-describedby={
                errorFor("title") ? `${formId}-title-error` : undefined
              }
            />
            <FieldError id={`${formId}-title-error`}>
              {errorFor("title")}
            </FieldError>
          </Field>

          <Field data-invalid={Boolean(errorFor("slug")) || undefined}>
            <FieldLabel htmlFor={`${formId}-slug`}>Slug</FieldLabel>
            <Input
              id={`${formId}-slug`}
              name="slug"
              type="text"
              maxLength={120}
              placeholder="small-living-room-ideas"
              value={values.slug}
              onChange={(event) => {
                const slug = event.target.value;
                // Editing the slug by hand pauses auto-generation;
                // clearing it back to the generated value resumes it.
                setSlugAuto(slug === slugify(values.title));
                update("slug", slug);
              }}
              aria-invalid={Boolean(errorFor("slug")) || undefined}
              aria-describedby={`${formId}-slug-description${
                errorFor("slug") ? ` ${formId}-slug-error` : ""
              }`}
            />
            <FieldDescription id={`${formId}-slug-description`}>
              Auto-generated from the title — this becomes the web address
              (/blog/…).
            </FieldDescription>
            <FieldError id={`${formId}-slug-error`}>
              {errorFor("slug")}
            </FieldError>
          </Field>
        </div>

        <Field data-invalid={Boolean(errorFor("excerpt")) || undefined}>
          <FieldLabel htmlFor={`${formId}-excerpt`}>
            Excerpt (short summary)
          </FieldLabel>
          <Textarea
            id={`${formId}-excerpt`}
            name="excerpt"
            rows={2}
            maxLength={300}
            placeholder="One or two sentences shown on the blog listing and search results. (optional)"
            value={values.excerpt}
            onChange={(event) => update("excerpt", event.target.value)}
            aria-invalid={Boolean(errorFor("excerpt")) || undefined}
            aria-describedby={
              errorFor("excerpt") ? `${formId}-excerpt-error` : undefined
            }
          />
          <FieldError id={`${formId}-excerpt-error`}>
            {errorFor("excerpt")}
          </FieldError>
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field data-invalid={Boolean(errorFor("status")) || undefined}>
            <FieldLabel htmlFor={`${formId}-status`}>Status</FieldLabel>
            <Select
              items={[
                { value: "Draft", label: "Draft — only you can see it" },
                { value: "Published", label: "Published — live on /blog" },
              ]}
              value={values.status}
              onValueChange={(value) => {
                if (value === "Draft" || value === "Published") {
                  update("status", value);
                }
              }}
            >
              <SelectTrigger
                id={`${formId}-status`}
                className="w-full"
                aria-invalid={Boolean(errorFor("status")) || undefined}
                aria-describedby={
                  errorFor("status") ? `${formId}-status-error` : undefined
                }
              >
                <SelectValue placeholder="Choose a status…" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Draft">
                  Draft — only you can see it
                </SelectItem>
                <SelectItem value="Published">
                  Published — live on /blog
                </SelectItem>
              </SelectContent>
            </Select>
            <FieldError id={`${formId}-status-error`}>
              {errorFor("status")}
            </FieldError>
          </Field>

          <Field data-invalid={Boolean(errorFor("coverImage")) || undefined}>
            <FieldLabel htmlFor={`${formId}-cover`}>
              Cover image (from Media library)
            </FieldLabel>

            {imageFiles.length > 0 ? (
              <>
                <Select
                  items={imageFiles.map((file) => ({
                    value: file.url,
                    label: file.name,
                  }))}
                  value={
                    imageFiles.some((file) => file.url === values.coverImage)
                      ? values.coverImage
                      : null
                  }
                  onValueChange={(value) =>
                    update(
                      "coverImage",
                      typeof value === "string" ? value : "",
                    )
                  }
                >
                  <SelectTrigger
                    id={`${formId}-cover`}
                    className="w-full"
                    aria-invalid={
                      Boolean(errorFor("coverImage")) || undefined
                    }
                    aria-describedby={
                      errorFor("coverImage")
                        ? `${formId}-cover-error`
                        : `${formId}-cover-description`
                    }
                  >
                    <SelectValue placeholder="Choose an uploaded image…" />
                  </SelectTrigger>
                  <SelectContent>
                    {imageFiles.map((file) => (
                      <SelectItem key={file.id} value={file.url}>
                        {file.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {values.coverImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={values.coverImage}
                    alt=""
                    className="h-20 w-28 shrink-0 rounded-lg border border-ink/10 object-cover"
                  />
                ) : null}
              </>
            ) : (
              <div className="rounded-xl border border-dashed border-ink/20 bg-parchment/60 px-4 py-3 text-sm text-muted-foreground">
                No images yet.{" "}
                <Link
                  href="/dashboard/media"
                  className="font-medium text-ink underline decoration-brass decoration-2 underline-offset-4 hover:text-brass"
                >
                  Upload photos in Media first
                </Link>
                .
              </div>
            )}

            {errorFor("coverImage") ? (
              <FieldError id={`${formId}-cover-error`}>
                {errorFor("coverImage")}
              </FieldError>
            ) : (
              <FieldDescription id={`${formId}-cover-description`}>
                Optional. Shown at the top of the article and on the blog
                listing.
              </FieldDescription>
            )}
          </Field>
        </div>

        <Field data-invalid={Boolean(errorFor("content")) || undefined}>
          <FieldLabel htmlFor={`${formId}-content`}>
            Article content *
          </FieldLabel>
          <BlogRichTextEditor
            id={`${formId}-content`}
            value={values.content}
            onChange={(html) => update("content", html)}
            invalid={Boolean(errorFor("content"))}
            describedBy={
              errorFor("content")
                ? `${formId}-content-error`
                : `${formId}-content-description`
            }
          />
          <FieldDescription id={`${formId}-content-description`}>
            Format with the toolbar — headings, lists and quotes appear on
            the article page exactly as written here.
          </FieldDescription>
          <FieldError id={`${formId}-content-error`}>
            {errorFor("content")}
          </FieldError>
        </Field>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-ink/10 pt-5">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push("/dashboard/blog")}
          disabled={activeMutation.isPending}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={activeMutation.isPending}>
          {activeMutation.isPending ? (
            <>
              <PiSpinnerGap className="animate-spin" aria-hidden="true" />
              Saving…
            </>
          ) : initialPost ? (
            "Update post"
          ) : (
            <>
              <PiPlus aria-hidden="true" />
              Add post
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
