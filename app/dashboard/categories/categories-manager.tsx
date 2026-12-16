"use client";

import { useCallback, useId, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { PiPlus, PiSpinnerGap } from "react-icons/pi";

import { createCategoryColumns } from "./columns";
import { DataTable } from "@/components/data-table/data-table";
import {
  useCategories,
  useCreateCategory,
  useUpdateCategory,
} from "@/hooks/use-category";
import { slugify, type CategoryField, type CategoryRow } from "@/schemas/categorySchema";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { useMediaFiles } from "@/hooks/use-media";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

const COLUMN_LABELS: Record<string, string> = {
  name: "Name",
  slug: "Slug",
  description: "Description",
  createdAt: "Created",
};

type FormValues = {
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
};

const EMPTY_VALUES: FormValues = {
  name: "",
  slug: "",
  description: "",
  imageUrl: "",
};

const IMAGE_EXTENSIONS = new Set(["avif", "gif", "jpeg", "jpg", "png", "svg", "webp"]);

export default function CategoriesManager() {
  const [values, setValues] = useState<FormValues>(EMPTY_VALUES);
  const [editing, setEditing] = useState<CategoryRow | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  // Slug follows the name automatically until the user edits it by hand.
  const [slugAuto, setSlugAuto] = useState(true);
  const formId = useId();

  const { data, isPending, isError, isFetching, error, refetch } =
    useCategories();
  const { data: mediaFiles } = useMediaFiles();

  const imageFiles = useMemo(
    () =>
      (mediaFiles ?? []).filter((file) =>
        IMAGE_EXTENSIONS.has(file.name.split(".").pop()?.toLowerCase() ?? ""),
      ),
    [mediaFiles],
  );

  const resetForm = useCallback(() => {
    setValues(EMPTY_VALUES);
    setEditing(null);
    setDialogOpen(false);
    setSlugAuto(true);
  }, []);

  const createMutation = useCreateCategory(resetForm);
  const updateMutation = useUpdateCategory(resetForm);

  const activeMutation = editing ? updateMutation : createMutation;
  const fieldErrors = activeMutation.error?.fieldErrors ?? {};
  const errorFor = (field: CategoryField) => fieldErrors[field];

  const update = (field: keyof FormValues, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
  };

  const startEdit = useCallback((category: CategoryRow) => {
    setEditing(category);
    setValues({
      name: category.name,
      slug: category.slug,
      description: category.description ?? "",
      imageUrl: category.imageUrl ?? "",
    });
    // Renaming regenerates the slug unless the user customises it manually.
    setSlugAuto(true);
    setDialogOpen(true);
  }, []);

  const columns = useMemo(
    () => createCategoryColumns(startEdit),
    [startEdit],
  );

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (activeMutation.isPending) return;

    const payload = {
      name: values.name.trim(),
      slug: values.slug.trim() || undefined,
      description: values.description.trim() || undefined,
      imageUrl: values.imageUrl.trim() || undefined,
    };

    if (editing) {
      updateMutation.mutate({ id: editing.id, input: payload });
    } else {
      createMutation.mutate(payload);
    }
  }

  function handleCancel() {
    resetForm();
    createMutation.reset();
    updateMutation.reset();
  }

  return (
    <div className="flex flex-col gap-8">
      {/* Add category trigger */}
      <div className="flex justify-end">
        <Button
          type="button"
          onClick={() => {
            resetForm();
            createMutation.reset();
            updateMutation.reset();
            setDialogOpen(true);
          }}
        >
          <PiPlus aria-hidden="true" />
          Add category
        </Button>
      </div>

      {/* Add / edit dialog */}
      <Dialog
        open={dialogOpen}
        onOpenChange={(next) => {
          if (!next) handleCancel();
          setDialogOpen(next);
        }}
      >
        <DialogContent className="sm:max-w-2xl">
          <form onSubmit={handleSubmit}>
            <DialogHeader>
              <DialogTitle className="font-display text-xl tracking-[-0.01em] text-ink">
                {editing ? `Edit “${editing.name}”` : "Add a category"}
              </DialogTitle>
              <DialogDescription>
                {editing
                  ? "Update the name, slug or description for this category."
                  : "Create a category for organising projects and pages on the website."}
              </DialogDescription>
            </DialogHeader>

            <div className="flex flex-col gap-4 py-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field data-invalid={Boolean(errorFor("name")) || undefined}>
              <FieldLabel htmlFor={`${formId}-name`}>Name *</FieldLabel>
              <Input
                id={`${formId}-name`}
                name="name"
                type="text"
                required
                minLength={2}
                maxLength={80}
                placeholder="e.g. Living Room"
                value={values.name}
                onChange={(event) => {
                  const name = event.target.value;
                  setValues((current) => ({
                    ...current,
                    name,
                    slug: slugAuto ? slugify(name) : current.slug,
                  }));
                }}
                aria-invalid={Boolean(errorFor("name")) || undefined}
                aria-describedby={
                  errorFor("name") ? `${formId}-name-error` : undefined
                }
              />
              <FieldError id={`${formId}-name-error`}>
                {errorFor("name")}
              </FieldError>
            </Field>

            <Field data-invalid={Boolean(errorFor("slug")) || undefined}>
              <FieldLabel htmlFor={`${formId}-slug`}>Slug</FieldLabel>
              <Input
                id={`${formId}-slug`}
                name="slug"
                type="text"
                maxLength={80}
                placeholder="living-room"
                value={values.slug}
                onChange={(event) => {
                  const slug = event.target.value;
                  // Editing the slug by hand pauses auto-generation;
                  // clearing it back to the generated value resumes it.
                  setSlugAuto(slug === slugify(values.name));
                  update("slug", slug);
                }}
                aria-invalid={Boolean(errorFor("slug")) || undefined}
                aria-describedby={`${formId}-slug-description${
                  errorFor("slug") ? ` ${formId}-slug-error` : ""
                }`}
              />
              <FieldDescription id={`${formId}-slug-description`}>
                Auto-generated from the name — edit only if you need a custom one.
              </FieldDescription>
              <FieldError id={`${formId}-slug-error`}>
                {errorFor("slug")}
              </FieldError>
            </Field>
          </div>

          <Field
            data-invalid={Boolean(errorFor("description")) || undefined}
          >
            <FieldLabel htmlFor={`${formId}-description`}>
              Description
            </FieldLabel>
            <Textarea
              id={`${formId}-description`}
              name="description"
              rows={3}
              maxLength={300}
              placeholder="What belongs in this category? (optional)"
              value={values.description}
              onChange={(event) => update("description", event.target.value)}
              aria-invalid={Boolean(errorFor("description")) || undefined}
              aria-describedby={
                errorFor("description")
                  ? `${formId}-description-error`
                  : undefined
              }
            />
            <FieldError id={`${formId}-description-error`}>
              {errorFor("description")}
            </FieldError>
          </Field>

              <Field data-invalid={Boolean(errorFor("imageUrl")) || undefined}>
                <FieldLabel htmlFor={`${formId}-category-image`}>
                  Category photo (from Media library)
                </FieldLabel>

                {imageFiles.length > 0 ? (
                  <>
                    <Select
                      items={imageFiles.map((file) => ({
                        value: file.url,
                        label: file.name,
                      }))}
                      value={
                        imageFiles.some((file) => file.url === values.imageUrl)
                          ? values.imageUrl
                          : null
                      }
                      onValueChange={(value) =>
                        update(
                          "imageUrl",
                          typeof value === "string" ? value : "",
                        )
                      }
                    >
                      <SelectTrigger
                        id={`${formId}-category-image`}
                        className="w-full"
                        aria-invalid={Boolean(errorFor("imageUrl")) || undefined}
                        aria-describedby={
                          errorFor("imageUrl")
                            ? `${formId}-category-image-error`
                            : `${formId}-category-image-description`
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

                    {values.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={values.imageUrl}
                        alt=""
                        className="h-20 w-28 shrink-0 rounded-lg border border-ink/10 object-cover"
                      />
                    ) : null}
                  </>
                ) : (
                  <div className="rounded-xl border border-dashed border-ink/20 bg-parchment/60 px-4 py-5 text-sm text-muted-foreground">
                    No images uploaded yet.{" "}
                    <Link
                      href="/dashboard/media"
                      className="font-medium text-ink underline decoration-brass decoration-2 underline-offset-4 hover:text-brass"
                    >
                      Upload photos in Media first
                    </Link>{" "}
                    — the category photo comes from your uploaded media.
                  </div>
                )}

                {errorFor("imageUrl") ? (
                  <FieldError id={`${formId}-category-image-error`}>
                    {errorFor("imageUrl")}
                  </FieldError>
                ) : (
                  <FieldDescription id={`${formId}-category-image-description`}>
                    Optional. Shown as this category&apos;s cover photo on the
                    website.
                  </FieldDescription>
                )}
              </Field>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={handleCancel}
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
                ) : editing ? (
                  "Update category"
                ) : (
                  <>
                    <PiPlus aria-hidden="true" />
                    Add category
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Library */}
      <DataTable<CategoryRow>
        columns={columns}
        data={data ?? []}
        isLoading={isPending}
        isError={isError}
        error={error}
        onRetry={() => refetch()}
        onRefresh={() => refetch()}
        isFetching={isFetching}
        columnLabels={COLUMN_LABELS}
        searchPlaceholder="Search categories…"
        emptyMessage="No categories yet. Add your first one above."
      />
    </div>
  );
}
