import { useEffect, useMemo, useRef, useState } from "react";
import PropTypes from "prop-types";
import { LuUpload, LuFile, LuX } from "react-icons/lu";
import Button from "@/components/ui/Button";
import ImageLightbox from "@/components/ui/ImageLightbox/ImageLightbox";
import { formatFileSize } from "@/utils/formatters";
import { isImageFile } from "@/utils/files";
import "./FileUpload.css";

/**
 * FileUpload
 *
 * Controlled multi-file picker with previews (image thumbnails, or
 * an icon + filename + size for everything else) and per-file
 * removal. Purely presentational - it reports raw file-input events
 * via `onAddFiles`/`onRemoveFile` and renders whatever `files` and
 * `error` it's given; validation and merging logic live with the
 * caller (see `useTicketSubmissionForm` + `utils/files.js`) so this
 * component stays reusable for any future upload flow.
 *
 * @param {string} id
 * @param {string} [label]
 * @param {File[]} files - Currently accepted files (controlled).
 * @param {(newFiles: File[]) => void} onAddFiles
 * @param {(index: number) => void} onRemoveFile
 * @param {string} [error] - Shown below the list, e.g. a rejected file.
 * @param {string} [helperText]
 * @param {boolean} [disabled=false]
 * @param {string} [accept] - Passed straight to the native file input.
 *
 * @example
 * <FileUpload
 *   id="attachments"
 *   label="Attachments"
 *   files={files}
 *   onAddFiles={handleAddFiles}
 *   onRemoveFile={handleRemoveFile}
 *   error={fileError}
 * />
 */
export default function FileUpload({
  id,
  label = "",
  files,
  onAddFiles,
  onRemoveFile,
  error = "",
  helperText = "",
  disabled = false,
  accept,
}) {
  const inputRef = useRef(null);

  // null = closed; { src, name } = open
  const [lightbox, setLightbox] = useState(null);

  // Object URLs are only needed for image previews, and must be
  // revoked when a file is removed or the component unmounts to
  // avoid leaking memory.
  const previewUrls = useMemo(() => {
    const map = new Map();
    files.forEach((file) => {
      if (isImageFile(file)) {
        map.set(file, URL.createObjectURL(file));
      }
    });
    return map;
  }, [files]);

  useEffect(() => {
    return () => {
      previewUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [previewUrls]);

  const handlePick = () => inputRef.current?.click();

  const handleChange = (event) => {
    const picked = Array.from(event.target.files ?? []);
    if (picked.length > 0) onAddFiles(picked);
    // Reset so picking the exact same file again still fires onChange.
    event.target.value = "";
  };

  const handleOpenPreview = (file, previewUrl, isImage) => {
    if (isImage && previewUrl) {
      // Open in-app lightbox for images
      setLightbox({ src: previewUrl, name: file.name });
    } else {
      // Non-image files: open in a new browser tab
      const url = URL.createObjectURL(file);
      window.open(url, "_blank", "noopener,noreferrer");
      URL.revokeObjectURL(url);
    }
  };

  return (
    <div className="file-upload">
      {label && <p className="file-upload__label">{label}</p>}
      <input
        ref={inputRef}
        id={id}
        type="file"
        multiple
        accept={accept}
        onChange={handleChange}
        disabled={disabled}
        className="file-upload__input"
      />

      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={handlePick}
        disabled={disabled}
        aria-label="Add files"
      >
        <LuUpload aria-hidden="true" /> Add files
      </Button>

      {helperText && <p className="file-upload__helper">{helperText}</p>}

      {files.length > 0 && (
        <ul className="file-upload__list">
          {files.map((file, index) => {
            const previewUrl = previewUrls.get(file);
            const isImage = isImageFile(file);

            return (
              <li key={`${file.name}-${file.lastModified}-${index}`} className="file-upload__item">
                {/* Clickable preview area: thumbnail/icon + filename */}
                <button
                  type="button"
                  className="file-upload__preview-btn"
                  onClick={() => handleOpenPreview(file, previewUrl, isImage)}
                  title={isImage ? `Preview ${file.name}` : `Open ${file.name}`}
                  aria-label={isImage ? `Preview ${file.name}` : `Open ${file.name} in new tab`}
                >
                  {previewUrl ? (
                    <img src={previewUrl} alt="" className="file-upload__thumb" />
                  ) : (
                    <span className="file-upload__icon">
                      <LuFile aria-hidden="true" />
                    </span>
                  )}

                  <span className="file-upload__meta">
                    <span className="file-upload__name">{file.name}</span>
                    <span className="file-upload__size">{formatFileSize(file.size)}</span>
                  </span>
                </button>

                <button
                  type="button"
                  className="file-upload__remove"
                  onClick={() => onRemoveFile(index)}
                  disabled={disabled}
                  aria-label={`Remove ${file.name}`}
                >
                  <LuX aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {error && <p className="file-upload__error">{error}</p>}
      {lightbox && (
        <ImageLightbox
          src={lightbox.src}
          name={lightbox.name}
          onClose={() => setLightbox(null)}
        />
      )}
    </div>
  );
}

FileUpload.propTypes = {
  id: PropTypes.string.isRequired,
  label: PropTypes.string,
  files: PropTypes.arrayOf(PropTypes.instanceOf(File)).isRequired,
  onAddFiles: PropTypes.func.isRequired,
  onRemoveFile: PropTypes.func.isRequired,
  error: PropTypes.string,
  helperText: PropTypes.string,
  disabled: PropTypes.bool,
  accept: PropTypes.string,
};
