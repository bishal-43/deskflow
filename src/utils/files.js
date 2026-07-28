import {
  ALLOWED_EXTENSIONS,
  MAX_FILE_SIZE_BYTES,
  MAX_FILES,
  MAX_TOTAL_UPLOAD_SIZE_BYTES,
} from "@/constants/attachments";
import { formatFileSize } from "@/utils/formatters";

const IMAGE_EXTENSIONS = [".png", ".jpg", ".jpeg", ".gif", ".webp"];

function hasExtension(file, extensions) {
  const name = file.name.toLowerCase();
  return extensions.some((ext) => name.endsWith(ext));
}

/** Whether a file should get an image thumbnail vs. a generic file icon. */
export function isImageFile(file) {
  return hasExtension(file, IMAGE_EXTENSIONS) || file.type.startsWith("image/");
}

/**
 * validateNewFiles
 *
 * Checks a freshly-picked file list against type, per-file size,
 * cumulative total size, and file count limits - mirroring what the
 * backend actually enforces (10MB per file AND 10MB per request, see
 * `constants/attachments.js`) plus the frontend-only type/count caps.
 *
 * @param {File[]} newFiles - Files just picked, not yet accepted.
 * @param {File[]} existingFiles - Already-accepted files in the form.
 * @returns {{ accepted: File[], error: string|null }}
 */
export function validateNewFiles(newFiles, existingFiles) {
  // Single pass over existingFiles: capture both count and cumulative size
  // so we don't iterate the array twice.
  let runningTotal = 0;
  for (const { size } of existingFiles) {
    runningTotal += size;
  }

  if (existingFiles.length + newFiles.length > MAX_FILES) {
    return { accepted: [], error: `You can attach up to ${MAX_FILES} files.` };
  }

  const accepted = [];
  const rejected = [];

  newFiles.forEach((file) => {
    if (!hasExtension(file, ALLOWED_EXTENSIONS)) {
      rejected.push(`${file.name} (unsupported file type)`);
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      rejected.push(`${file.name} (over ${formatFileSize(MAX_FILE_SIZE_BYTES)})`);
      return;
    }

    if (runningTotal + file.size > MAX_TOTAL_UPLOAD_SIZE_BYTES) {
      rejected.push(`${file.name} (would exceed the ${formatFileSize(MAX_TOTAL_UPLOAD_SIZE_BYTES)} total limit)`);
      return;
    }

    runningTotal += file.size;
    accepted.push(file);
  });

  return {
    accepted,
    error: rejected.length > 0 ? `Some files couldn't be added: ${rejected.join(", ")}` : null,
  };
}
