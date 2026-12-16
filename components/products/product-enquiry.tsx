"use client";

import { useId, useState, type FormEvent } from "react";
import { PiSpinnerGap, PiWhatsappLogo } from "react-icons/pi";

import { useCreateEnquiry } from "@/hooks/use-enquiry";
import { Button, buttonVariants } from "@/components/ui/button";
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
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const WHATSAPP_NUMBER = (
  process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "919315250890"
).replace(/\D/g, "");

type ProductEnquiryProps = {
  /** Product or category name shown in the dialog and messages. */
  title: string;
  /** e.g. "Modular Kitchens" when enquiring about a product. */
  categoryName?: string;
  productId?: string;
  categoryId?: string;
  kind: "Product" | "Category";
  /** Button style for the trigger. @default "default" */
  variant?: "default" | "outline" | "secondary" | "ghost";
  size?: "sm" | "default" | "lg";
  className?: string;
};

/**
 * Per-product / per-category enquiry.
 *
 * Opens a small dialog asking only for name, phone number and location, then
 * submits through the dedicated enquiry action/hook into the Enquiry table
 * (worked from /dashboard/enquiries). A WhatsApp button beside it opens
 * wa.me with the same enquiry pre-typed — no form needed.
 */
export default function ProductEnquiry({
  title,
  categoryName,
  productId,
  categoryId,
  kind,
  variant = "default",
  size = "sm",
  className,
}: ProductEnquiryProps) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [location, setLocation] = useState("");
  const formId = useId();

  const mutation = useCreateEnquiry(() => {
    setOpen(false);
    setName("");
    setPhoneNumber("");
    setLocation("");
  });

  const enquiryMessage = categoryName
    ? `Hello Kalptaru Design Studio, I'm interested in "${title}" (${categoryName}). Please share price and details.`
    : `Hello Kalptaru Design Studio, I'm interested in "${title}" (${kind}). Please share price and details.`;

  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(enquiryMessage)}`;

  const errorFor = (field: "name" | "phoneNumber" | "location") =>
    mutation.error?.fieldErrors?.[field];

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (mutation.isPending) return;

    mutation.mutate({
      name: name.trim(),
      phoneNumber: phoneNumber.trim(),
      location: location.trim(),
      subjectType: kind,
      subjectTitle: title,
      categoryName,
      productId,
      categoryId,
    });
  }

  function handleOpenChange(next: boolean) {
    setOpen(next);
    if (!next) mutation.reset();
  }

  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <Dialog open={open} onOpenChange={handleOpenChange}>
        <Button
          type="button"
          variant={variant}
          size={size}
          onClick={() => setOpen(true)}
        >
          Enquire
        </Button>

        <DialogContent className="sm:max-w-md">
          <form onSubmit={handleSubmit}>
            <DialogHeader>
              <DialogTitle className="font-display text-xl tracking-[-0.01em] text-ink">
                Enquire about {title}
              </DialogTitle>
              <DialogDescription>
                {kind === "Product" && categoryName
                  ? `${categoryName} · `
                  : ""}
                Just your name, phone number and location — we&apos;ll take
                it from there.
              </DialogDescription>
            </DialogHeader>

            <div className="flex flex-col gap-4 py-5">
              <Field data-invalid={Boolean(errorFor("name")) || undefined}>
                <FieldLabel htmlFor={`${formId}-name`}>Name *</FieldLabel>
                <Input
                  id={`${formId}-name`}
                  name="name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={100}
                  autoComplete="name"
                  placeholder="Your name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  aria-invalid={Boolean(errorFor("name")) || undefined}
                  aria-describedby={
                    errorFor("name") ? `${formId}-name-error` : undefined
                  }
                />
                <FieldError id={`${formId}-name-error`}>
                  {errorFor("name")}
                </FieldError>
              </Field>

              <Field
                data-invalid={Boolean(errorFor("phoneNumber")) || undefined}
              >
                <FieldLabel htmlFor={`${formId}-phone`}>
                  Phone number *
                </FieldLabel>
                <Input
                  id={`${formId}-phone`}
                  name="phoneNumber"
                  type="tel"
                  inputMode="tel"
                  required
                  maxLength={20}
                  autoComplete="tel"
                  placeholder="+91 98765 43210"
                  value={phoneNumber}
                  onChange={(event) => setPhoneNumber(event.target.value)}
                  aria-invalid={Boolean(errorFor("phoneNumber")) || undefined}
                  aria-describedby={
                    errorFor("phoneNumber") ? `${formId}-phone-error` : undefined
                  }
                />
                <FieldError id={`${formId}-phone-error`}>
                  {errorFor("phoneNumber")}
                </FieldError>
              </Field>

              <Field
                data-invalid={Boolean(errorFor("location")) || undefined}
              >
                <FieldLabel htmlFor={`${formId}-location`}>
                  Location *
                </FieldLabel>
                <Input
                  id={`${formId}-location`}
                  name="location"
                  type="text"
                  required
                  minLength={2}
                  maxLength={150}
                  autoComplete="address-level2"
                  placeholder="City or area"
                  value={location}
                  onChange={(event) => setLocation(event.target.value)}
                  aria-invalid={Boolean(errorFor("location")) || undefined}
                  aria-describedby={
                    errorFor("location") ? `${formId}-location-error` : undefined
                  }
                />
                <FieldError id={`${formId}-location-error`}>
                  {errorFor("location")}
                </FieldError>
              </Field>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => handleOpenChange(false)}
                disabled={mutation.isPending}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={mutation.isPending}>
                {mutation.isPending ? (
                  <>
                    <PiSpinnerGap className="animate-spin" aria-hidden="true" />
                    Sending…
                  </>
                ) : (
                  "Send enquiry"
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Enquire about ${title} on WhatsApp`}
        className={buttonVariants({
          variant: "outline",
          size,
          className:
            "border-[#25d366]/60 text-[#128c4b] hover:bg-[#25d366]/10 hover:text-[#128c4b]",
        })}
      >
        <PiWhatsappLogo aria-hidden="true" />
        WhatsApp
      </a>
    </span>
  );
}
