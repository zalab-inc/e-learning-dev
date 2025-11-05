import { z } from "zod";

export const generateCertificateSchema = z.object({
  courseId: z.string().min(1, "Course ID is required"),
});

export const verifyCertificateSchema = z.object({
  certificateNumber: z.string().min(1, "Certificate number is required"),
});

export type GenerateCertificateInput = z.infer<typeof generateCertificateSchema>;
export type VerifyCertificateInput = z.infer<typeof verifyCertificateSchema>;
