import { z } from "zod";

/**
 * Product/category enquiry contract, shared by the server action and the
 * client hook. Enquiries are stored in their own `Enquiry` table (separate
 * from website Contact messages) and worked from `/dashboard/enquiries`.
 *
 * The visitor only ever sends name, phone number and location — the subject
 * (which product/category) is attached by the page they enquired from.
 */

const PHONE_CHARS = /^\+?[0-9\s()./-]+$/;

function normalizePhone(value: string): string {
  const digits = value.replace(/\D/g, "");
  return value.startsWith("+") ? `+${digits}` : digits;
}

export const EnquirySchema = z.object({
  name: z
    .string({ error: "Name is required" })
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name cannot exceed 100 characters"),

  phoneNumber: z
    .string({ error: "A phone number helps us reach you" })
    .trim()
    .min(1, "A phone number helps us reach you")
    .max(20, "Phone number cannot exceed 20 characters")
    .refine((value) => PHONE_CHARS.test(value), {
      message: "Use digits, spaces and + - ( ) . / only",
    })
    .refine(
      (value) => {
        const digits = value.replace(/\D/g, "");
        return digits.length >= 10 && digits.length <= 15;
      },
      { message: "Enter a valid phone number with 10 to 15 digits" },
    )
    .transform(normalizePhone),

  location: z
    .string({ error: "Which city or area are you in?" })
    .trim()
    .min(2, "Which city or area are you in?")
    .max(150, "Location cannot exceed 150 characters"),

  subjectType: z.enum(["Product", "Category"]),

  subjectTitle: z
    .string({ error: "Missing enquiry subject" })
    .trim()
    .min(1, "Missing enquiry subject")
    .max(200, "Subject is too long"),

  categoryName: z
    .string()
    .trim()
    .max(120, "Category name is too long")
    .optional(),

  productId: z.string().trim().max(64).optional(),
  categoryId: z.string().trim().max(64).optional(),
});

export type EnquiryInput = z.infer<typeof EnquirySchema>;

export type EnquiryField = "name" | "phoneNumber" | "location";

export type EnquirySuccess = {
  success: true;
  message: string;
};

export type EnquiryFailure = {
  success: false;
  message: string;
  fieldErrors: Partial<Record<EnquiryField, string>>;
};

export type EnquiryResult = EnquirySuccess | EnquiryFailure;

/**
 * An enquiry row as it crosses the server → client boundary.
 * `createdAt` is an ISO string (Server Action payloads must be serializable).
 */
export type EnquiryRow = {
  id: string;
  name: string;
  phoneNumber: string;
  location: string;
  subjectType: string;
  subjectTitle: string;
  categoryName: string | null;
  productId: string | null;
  categoryId: string | null;
  createdAt: string;
};
