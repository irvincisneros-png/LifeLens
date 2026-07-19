import { z } from "zod";

export const microscopeAssetRecordSchema = z.object({
  assetId: z.string().min(1),
  repositoryFilename: z.string().min(1),
  deployedFilename: z.string().min(1),
  creatorInstitution: z.string().min(1),
  title: z.string().min(1),
  sourcePage: z.string().url(),
  directSource: z.string().url(),
  licence: z.string().min(1),
  licenceUrl: z.string().url(),
  attribution: z.string().min(1),
  derivativesPermitted: z.literal(true),
  downloadedAt: z.iso.date(),
  originalSha256: z.string().regex(/^[a-f0-9]{64}$/),
  deployedSha256: z.string().regex(/^[a-f0-9]{64}$/),
  originalDimensions: z.string().min(1),
  deployedDimensions: z.string().min(1),
  processing: z.string().min(1),
  specimenIdentity: z.string().min(1),
  preparation: z.string().min(1),
  sourceMagnification: z.string().min(1),
  calibrationBasis: z.string().min(1),
  uncertainty: z.string().min(1),
  resolutionLimit: z.string().min(1),
  role: z.literal("authentic micrograph"),
  generated: z.literal(false),
  provenanceReview: z.literal("checked"),
  scienceTeacherReview: z.enum(["pending", "approved"]),
  culturalReview: z.literal("not applicable"),
}).strict();

export function validateMicroscopeAsset(value: unknown) {
  return microscopeAssetRecordSchema.safeParse(value);
}

const pointSchema = z.object({
  x: z.number().finite().min(0).max(1),
  y: z.number().finite().min(0).max(1),
}).strict();

const calibrationSchema = z.discriminatedUnion("status", [
  z.object({
    status: z.literal("calibrated"),
    referenceObjective: z.union([z.literal(4), z.literal(10), z.literal(40)]),
    referenceFieldOfViewMicrometres: z.number().finite().positive(),
    uncertaintyPercent: z.number().finite().positive().max(100),
    basis: z.string().min(1),
  }).strict(),
  z.object({ status: z.literal("qualitative"), reason: z.string().min(1) }).strict(),
]);

export const microscopeSlideSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  scientificName: z.string().min(1).optional(),
  specimenGroup: z.enum(["plant", "animal", "fungal", "bacterial", "single-celled eukaryote"]),
  assetPath: z.string().startsWith("/specimens/"),
  fallbackAssetPath: z.string().startsWith("/specimens/").optional(),
  role: z.enum(["authentic micrograph", "reviewed scientific illustration"]),
  preparation: z.string().min(1),
  stains: z.array(z.string().min(1)),
  focalPlanes: z.array(z.number().finite().min(0).max(1)).min(1),
  startFocus: z.number().finite().min(0).max(1),
  startStage: pointSchema,
  target: pointSchema,
  startIllumination: z.number().finite().min(0).max(100),
  calibration: calibrationSchema,
  visibleFeatures: z.array(z.object({
    id: z.string().min(1),
    label: z.string().min(1),
    evidence: z.enum(["observed", "diagram-inferred", "not visible with this setup"]),
    description: z.string().min(1),
  }).strict()),
  resolutionLimit: z.string().min(1),
  attribution: z.string().min(1),
}).strict();

export function validateMicroscopeSlide(value: unknown) {
  return microscopeSlideSchema.safeParse(value);
}
