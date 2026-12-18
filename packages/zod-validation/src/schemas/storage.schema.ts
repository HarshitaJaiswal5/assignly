import { z } from "zod";

export const applicationIdSchema = z.object({
  id: z.string().uuid(),
});

export const fileKeySchema = z.object({
  key: z.string().trim().min(1).max(1024),
});

export const generateUploadUrlSchema = z.object({
  fileName: z.string().trim().min(1).max(255),
  contentType: z.enum([
    "application/pdf",
    "image/jpeg",
    "image/png",
  ]),
});

export const submitProofSchema = z.object({
  key: z.string().trim().min(1).max(1024),
  proofNote: z.string().trim().max(1000).optional(),
});

export type ApplicationIdSchema = z.infer<typeof applicationIdSchema>;
export type SubmitProofSchema = z.infer<typeof submitProofSchema>;
export type GenerateUploadUrlSchema = z.infer<typeof generateUploadUrlSchema>;
export type FileKeySchema = z.infer<typeof fileKeySchema>;