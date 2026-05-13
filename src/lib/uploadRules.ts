const DEFAULT_MAX_UPLOAD_MB = 20;

export const MAX_UPLOAD_MB = Number(import.meta.env.VITE_MAX_UPLOAD_MB || DEFAULT_MAX_UPLOAD_MB);
export const MAX_UPLOAD_BYTES = MAX_UPLOAD_MB * 1024 * 1024;

export const allowedUploadExtensions = ["pdf", "docx", "pptx", "jpg", "jpeg", "png"] as const;
export type AllowedUploadExtension = (typeof allowedUploadExtensions)[number];

export const allowedMimeTypes = new Set([
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "image/jpeg",
  "image/png"
]);

export function getExtension(filename: string) {
  return filename.split(".").pop()?.toLowerCase() || "";
}

export function validateUploadFile(file: File) {
  const extension = getExtension(file.name);
  if (!allowedUploadExtensions.includes(extension as AllowedUploadExtension)) {
    throw new Error(`Unsupported file type. Allowed files: ${allowedUploadExtensions.join(", ").toUpperCase()}.`);
  }

  if (file.type && !allowedMimeTypes.has(file.type)) {
    throw new Error("The selected file does not match the allowed document/image formats.");
  }

  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error(`File is too large. Maximum upload size is ${MAX_UPLOAD_MB}MB.`);
  }
}

export function sanitizeFilename(name: string) {
  const cleaned = name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9._-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^[-.]+|[-.]+$/g, "");

  return cleaned || "upload-file";
}

export function getFileBadgeType(filename: string) {
  const extension = getExtension(filename);
  if (extension === "jpeg") return "jpg";
  return extension || "file";
}
