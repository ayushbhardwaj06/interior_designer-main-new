"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { PiArrowUpRight, PiCheckCircle, PiSpinnerGap } from "react-icons/pi";

import { useContact } from "@/hooks/use-contact";
import type { ContactField } from "@/schemas/contactSchema";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type FormValues = {
  name: string;
  email: string;
  phoneNumber: string;
  location: string;
  message: string;
};

const INITIAL_VALUES: FormValues = {
  name: "",
  email: "",
  phoneNumber: "",
  location: "",
  message: "",
};

/** Order used to focus the first field the server rejected. */
const FIELD_ORDER: ContactField[] = [
  "name",
  "email",
  "phoneNumber",
  "location",
  "message",
];

export default function ContactForm() {
  const [values, setValues] = useState<FormValues>(INITIAL_VALUES);
  const mutation = useContact();
  const formId = useId();
  const refs = useRef<
    Partial<Record<ContactField, HTMLInputElement | HTMLTextAreaElement | null>>
  >({});

  function update<K extends keyof FormValues>(field: K, value: FormValues[K]) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  const errorFor = (field: ContactField) =>
    mutation.error?.fieldErrors?.[field];

  // Move focus to the first input the server rejected so keyboard users are
  // not left at the submit button with an error they cannot see.
  useEffect(() => {
    const error = mutation.error;
    if (!error) return;

    const firstInvalid = FIELD_ORDER.find((field) => error.fieldErrors?.[field]);
    if (firstInvalid) refs.current[firstInvalid]?.focus();
  }, [mutation.error]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (mutation.isPending) return;

    mutation.mutate({
      name: values.name.trim(),
      // The schema treats "" and whitespace as "no email".
      email: values.email.trim() || undefined,
      phoneNumber: values.phoneNumber.trim(),
      location: values.location.trim(),
      message: values.message.trim(),
    });
  }

  function handleReset() {
    mutation.reset();
    setValues(INITIAL_VALUES);
    requestAnimationFrame(() => refs.current.name?.focus());
  }

  if (mutation.isSuccess) {
    return (
      <div className="relative overflow-hidden rounded-2xl border border-ink/10 bg-parchment p-6 sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-20 size-56 rounded-full border border-ink/10"
        />

        <div
          role="status"
          className="relative flex flex-col items-center px-2 py-10 text-center sm:py-14"
        >
          <span className="flex size-14 items-center justify-center rounded-full bg-sage-deep text-cream">
            <PiCheckCircle className="size-7" aria-hidden="true" />
          </span>

          <h2 className="mt-5 font-display text-2xl tracking-[-0.01em] text-ink">
            Message received
          </h2>

          <p className="mt-2 max-w-sm text-sm leading-6 text-ink-soft">
            {mutation.data?.message ??
              "Thanks — your enquiry is with the studio."}
          </p>

          <div className="mt-7">
            <Button
              type="button"
              variant="outline"
              size="lg"
              onClick={handleReset}
            >
              Send another enquiry
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-ink/10 bg-parchment p-5 sm:p-7 lg:p-8">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-ink/10 pb-5">
        <h2 className="font-display text-2xl tracking-[-0.01em] text-ink">
          Send an enquiry
        </h2>
        <p className="text-xs text-ink-soft">* Required</p>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field data-invalid={Boolean(errorFor("name")) || undefined}>
            <FieldLabel htmlFor={`${formId}-name`}>Name *</FieldLabel>
            <Input
              id={`${formId}-name`}
              ref={(element) => {
                refs.current.name = element;
              }}
              name="name"
              type="text"
              required
              minLength={2}
              maxLength={100}
              autoComplete="name"
              placeholder="Your name"
              value={values.name}
              onChange={(event) => update("name", event.target.value)}
              aria-invalid={Boolean(errorFor("name")) || undefined}
              aria-describedby={
                errorFor("name") ? `${formId}-name-error` : undefined
              }
            />
            <FieldError id={`${formId}-name-error`}>
              {errorFor("name")}
            </FieldError>
          </Field>

          <Field data-invalid={Boolean(errorFor("email")) || undefined}>
            <FieldLabel htmlFor={`${formId}-email`}>
              Email (optional)
            </FieldLabel>
            <Input
              id={`${formId}-email`}
              ref={(element) => {
                refs.current.email = element;
              }}
              name="email"
              type="email"
              maxLength={254}
              autoComplete="email"
              placeholder="you@example.com"
              value={values.email}
              onChange={(event) => update("email", event.target.value)}
              aria-invalid={Boolean(errorFor("email")) || undefined}
              aria-describedby={
                errorFor("email") ? `${formId}-email-error` : undefined
              }
            />
            <FieldError id={`${formId}-email-error`}>
              {errorFor("email")}
            </FieldError>
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field data-invalid={Boolean(errorFor("phoneNumber")) || undefined}>
            <FieldLabel htmlFor={`${formId}-phone`}>Phone *</FieldLabel>
            <Input
              id={`${formId}-phone`}
              ref={(element) => {
                refs.current.phoneNumber = element;
              }}
              name="phoneNumber"
              type="tel"
              inputMode="tel"
              required
              maxLength={20}
              autoComplete="tel"
              placeholder="+91 98765 43210"
              value={values.phoneNumber}
              onChange={(event) => update("phoneNumber", event.target.value)}
              aria-invalid={Boolean(errorFor("phoneNumber")) || undefined}
              aria-describedby={
                errorFor("phoneNumber")
                  ? `${formId}-phone-error`
                  : undefined
              }
            />
            <FieldError id={`${formId}-phone-error`}>
              {errorFor("phoneNumber")}
            </FieldError>
          </Field>

          <Field data-invalid={Boolean(errorFor("location")) || undefined}>
            <FieldLabel htmlFor={`${formId}-location`}>
              City or area *
            </FieldLabel>
            <Input
              id={`${formId}-location`}
              ref={(element) => {
                refs.current.location = element;
              }}
              name="location"
              type="text"
              required
              minLength={2}
              maxLength={150}
              autoComplete="address-level2"
              placeholder="Where is the space?"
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
        </div>

        <Field data-invalid={Boolean(errorFor("message")) || undefined}>
          <FieldLabel htmlFor={`${formId}-message`}>
            Project details *
          </FieldLabel>
          <Textarea
            id={`${formId}-message`}
            ref={(element) => {
              refs.current.message = element;
            }}
            name="message"
            required
            minLength={10}
            maxLength={5000}
            rows={5}
            placeholder="The rooms involved, how you use them, and what you would like them to become."
            value={values.message}
            onChange={(event) => update("message", event.target.value)}
            aria-invalid={Boolean(errorFor("message")) || undefined}
            aria-describedby={
              errorFor("message") ? `${formId}-message-error` : undefined
            }
          />
          <FieldError id={`${formId}-message-error`}>
            {errorFor("message")}
          </FieldError>
        </Field>

        <div className="mt-1 flex flex-col gap-4 border-t border-ink/10 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-xs text-xs leading-5 text-ink-soft">
            We use your details only to reply to this enquiry. See our{" "}
            <Link
              href="/privacy"
              className="underline decoration-ink/25 underline-offset-2 transition-colors hover:text-ink"
            >
              privacy policy
            </Link>
            .
          </p>

          <Button type="submit" size="lg" disabled={mutation.isPending}>
            {mutation.isPending ? (
              <>
                <PiSpinnerGap className="animate-spin" aria-hidden="true" />
                Sending…
              </>
            ) : (
              <>
                Send enquiry
                <PiArrowUpRight aria-hidden="true" />
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
