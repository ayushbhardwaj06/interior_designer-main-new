"use client";

import {
  useCallback,
  useId,
  useMemo,
  useState,
  type FormEvent,
} from "react";
import Link from "next/link";
import { toast } from "sonner";
import { PiPlus, PiSpinnerGap } from "react-icons/pi";

import { createProductColumns } from "./columns";
import { DataTable } from "@/components/data-table/data-table";
import { useCategories } from "@/hooks/use-category";
import { useMediaFiles } from "@/hooks/use-media";
import {
  useCreateProduct,
  useProducts,
  useUpdateProduct,
} from "@/hooks/use-product";
import { slugify } from "@/schemas/categorySchema";
import type { ProductField, ProductRow } from "@/schemas/productSchema";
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
  title: "Product",
  categoryName: "Category",
  location: "Location",
  description: "Description",
  createdAt: "Created",
};

type FormValues = {
  title: string;
  slug: string;
  categoryId: string;
  imageUrl: string;
  location: string;
  description: string;
};

const EMPTY_VALUES: FormValues = {
  title: "",
  slug: "",
  categoryId: "",
  imageUrl: "",
  location: "",
  description: "",
};

const IMAGE_EXTENSIONS = new Set(["avif", "gif", "jpeg", "jpg", "png", "svg", "webp"]);

export default function ProductsManager() {
  const [values, setValues] = useState<FormValues>(EMPTY_VALUES);
  const [editing, setEditing] = useState<ProductRow | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  // Slug follows the title automatically until the user edits it by hand.
  const [slugAuto, setSlugAuto] = useState(true);
  const formId = useId();

  const { data, isPending, isError, isFetching, error, refetch } =
    useProducts();
  const { data: categories } = useCategories();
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

  const createMutation = useCreateProduct(resetForm);
  const updateMutation = useUpdateProduct(resetForm);

  const activeMutation = editing ? updateMutation : createMutation;
  const fieldErrors = activeMutation.error?.fieldErrors ?? {};
  const errorFor = (field: ProductField) => fieldErrors[field];

  const update = (field: keyof FormValues, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
  };

  const startEdit = useCallback((product: ProductRow) => {
    setEditing(product);
    setValues({
      title: product.title,
      slug: product.slug,
      categoryId: product.categoryId,
      imageUrl: product.imageUrl,
      location: product.location ?? "",
      description: product.description ?? "",
    });
    setSlugAuto(true);
    setDialogOpen(true);
  }, []);

  const columns = useMemo(() => createProductColumns(startEdit), [startEdit]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (activeMutation.isPending) return;

    if (!values.imageUrl.trim()) {
      toast.error("Please pick an image from your Media library.");
      return;
    }

    const payload = {
      title: values.title.trim(),
      slug: values.slug.trim() || undefined,
      categoryId: values.categoryId,
      imageUrl: values.imageUrl.trim(),
      location: values.location.trim() || undefined,
      description: values.description.trim() || undefined,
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
      {/* Add product trigger */}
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
          Add product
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
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <form onSubmit={handleSubmit}>
            <DialogHeader>
              <DialogTitle className="font-display text-xl tracking-[-0.01em] text-ink">
                {editing ? `Edit “${editing.title}”` : "Add a product"}
              </DialogTitle>
              <DialogDescription>
                {editing
                  ? "Update this product's details, category or photo."
                  : "Add a product to a category — pick its photo from your Media library and it will showcase on the website straight away."}
              </DialogDescription>
            </DialogHeader>

            <div className="flex flex-col gap-4 py-5">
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
                    placeholder="e.g. Living Room Interior Package"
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
                    placeholder="living-room-interior-package"
                    value={values.slug}
                    onChange={(event) => {
                      const slug = event.target.value;
                      setSlugAuto(slug === slugify(values.title));
                      update("slug", slug);
                    }}
                    aria-invalid={Boolean(errorFor("slug")) || undefined}
                    aria-describedby={`${formId}-slug-description${
                      errorFor("slug") ? ` ${formId}-slug-error` : ""
                    }`}
                  />
                  <FieldDescription id={`${formId}-slug-description`}>
                    Auto-generated from the title — edit only if needed.
                  </FieldDescription>
                  <FieldError id={`${formId}-slug-error`}>
                    {errorFor("slug")}
                  </FieldError>
                </Field>
              </div>

              <Field
                data-invalid={Boolean(errorFor("categoryId")) || undefined}
              >
                <FieldLabel htmlFor={`${formId}-category`}>
                  Category *
                </FieldLabel>
                <Select
                  items={(categories ?? []).map((category) => ({
                    value: category.id,
                    label: category.name,
                  }))}
                  value={values.categoryId === "" ? null : values.categoryId}
                  onValueChange={(value) =>
                    update(
                      "categoryId",
                      typeof value === "string" ? value : "",
                    )
                  }
                >
                  <SelectTrigger
                    id={`${formId}-category`}
                    className="w-full"
                    aria-invalid={
                      Boolean(errorFor("categoryId")) || undefined
                    }
                    aria-describedby={
                      errorFor("categoryId")
                        ? `${formId}-category-error`
                        : undefined
                    }
                  >
                    <SelectValue placeholder="Choose a category" />
                  </SelectTrigger>
                  <SelectContent>
                    {(categories ?? []).map((category) => (
                      <SelectItem key={category.id} value={category.id}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FieldError id={`${formId}-category-error`}>
                  {errorFor("categoryId")}
                </FieldError>
                {(categories ?? []).length === 0 ? (
                  <FieldDescription>
                    No categories yet —{" "}
                    <Link
                      href="/dashboard/categories"
                      className="underline underline-offset-2"
                    >
                      add one first
                    </Link>
                    .
                  </FieldDescription>
                ) : null}
              </Field>

              <Field
                data-invalid={Boolean(errorFor("imageUrl")) || undefined}
              >
                <FieldLabel htmlFor={`${formId}-media-image`}>
                  Image (from Media library) *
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
                        id={`${formId}-media-image`}
                        className="w-full"
                        aria-invalid={
                          Boolean(errorFor("imageUrl")) || undefined
                        }
                        aria-describedby={
                          errorFor("imageUrl")
                            ? `${formId}-image-error`
                            : `${formId}-image-description`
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
                    — product images can only come from your uploaded media.
                  </div>
                )}

                {errorFor("imageUrl") ? (
                  <FieldError id={`${formId}-image-error`}>
                    {errorFor("imageUrl")}
                  </FieldError>
                ) : (
                  <FieldDescription id={`${formId}-image-description`}>
                    Only images from your Media library are showcased on the
                    website.
                  </FieldDescription>
                )}
              </Field>

              <Field
                data-invalid={Boolean(errorFor("location")) || undefined}
              >
                <FieldLabel htmlFor={`${formId}-location`}>
                  Location
                </FieldLabel>
                <Input
                  id={`${formId}-location`}
                  name="location"
                  type="text"
                  maxLength={150}
                  placeholder="e.g. Ghaziabad (optional)"
                  value={values.location}
                  onChange={(event) => update("location", event.target.value)}
                  aria-invalid={Boolean(errorFor("location")) || undefined}
                  aria-describedby={
                    errorFor("location")
                      ? `${formId}-location-error`
                      : undefined
                  }
                />
                <FieldError id={`${formId}-location-error`}>
                  {errorFor("location")}
                </FieldError>
              </Field>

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
                  maxLength={500}
                  placeholder="What is this product/package? (optional)"
                  value={values.description}
                  onChange={(event) =>
                    update("description", event.target.value)
                  }
                  aria-invalid={
                    Boolean(errorFor("description")) || undefined
                  }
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
                  "Update product"
                ) : (
                  <>
                    <PiPlus aria-hidden="true" />
                    Add product
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Library */}
      <DataTable<ProductRow>
        columns={columns}
        data={data ?? []}
        isLoading={isPending}
        isError={isError}
        error={error}
        onRetry={() => refetch()}
        onRefresh={() => refetch()}
        isFetching={isFetching}
        columnLabels={COLUMN_LABELS}
        searchPlaceholder="Search products…"
        emptyMessage="No products yet. Add your first one above."
      />
    </div>
  );
}
