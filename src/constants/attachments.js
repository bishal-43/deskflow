/**
 * Attachment upload constraints for the Ticket Submission form.
 *
 * Size limits mirror the backend's actual multipart config
 * (`spring.servlet.multipart.max-file-size` / `max-request-size` in
 * `application.yaml`, both 10MB): each file must be under 10MB, AND
 * the combined size of every file in one submission must also stay
 * under 10MB - the backend rejects the whole request otherwise, not
 * just the oversized file, since `max-request-size` caps the entire
 * multipart body.
 *
 * The file-count cap and extension allow-list are NOT enforced by
 * the backend (it accepts any file type/count within the size
 * limits) - they're a frontend-only safeguard for a sane upload
 * experience, and can be relaxed here without a backend change.
 */
export const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;
export const MAX_TOTAL_UPLOAD_SIZE_BYTES = 10 * 1024 * 1024;
export const MAX_FILES = 5;

// Checked case-insensitively against the file name - more reliable
// across browsers/OSes than `file.type`, which is often empty or
// inconsistent for plain-text/log files.
export const ALLOWED_EXTENSIONS = [
  ".png",
  ".jpg",
  ".jpeg",
  ".gif",
  ".webp",
  ".pdf",
  ".txt",
  ".log",
  ".csv",
  ".doc",
  ".docx",
];

// Passed straight to the file input's `accept` attribute.
export const ACCEPT_ATTRIBUTE = ALLOWED_EXTENSIONS.join(",");
