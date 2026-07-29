import { useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import PropTypes from "prop-types";
import { LuX } from "react-icons/lu";

import "./ImageLightbox.css";

/**
 * ImageLightbox
 *
 * Full-screen overlay that displays a single image preview.
 * Renders into `document.body` via a portal so it sits above all
 * other stacking contexts regardless of where in the tree it lives.
 *
 * Closing behaviour:
 *  – Click the × button
 *  – Click the backdrop (outside the image)
 *  – Press Escape
 *
 * @param {string}      src      - Object URL (or any image URL) to display.
 * @param {string}      name     - File name used as the accessible alt text.
 * @param {() => void}  onClose  - Called when the user dismisses the lightbox.
 *
 * @example
 * {lightboxSrc && (
 *   <ImageLightbox
 *     src={lightboxSrc}
 *     name={lightboxName}
 *     onClose={() => setLightboxSrc(null)}
 *   />
 * )}
 */
export default function ImageLightbox({ src, name, onClose }) {
  // Close on Escape key
  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === "Escape") onClose();
    },
    [onClose]
  );

  useEffect(() => {
    document.addEventListener("keydown", handleKeyDown);
    // Prevent the page from scrolling while the lightbox is open
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [handleKeyDown]);

  // Close when clicking the backdrop, but not the image itself
  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) onClose();
  };

  return createPortal(
    <div
      className="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={`Preview: ${name}`}
      onClick={handleBackdropClick}
    >
      <button
        type="button"
        className="lightbox__close"
        onClick={onClose}
        aria-label="Close preview"
      >
        <LuX size={22} aria-hidden="true" />
      </button>

      <div className="lightbox__content">
        <img
          src={src}
          alt={name}
          className="lightbox__image"
          // Prevent clicks on the image from bubbling to the backdrop
          onClick={(e) => e.stopPropagation()}
        />
        <p className="lightbox__filename">{name}</p>
      </div>
    </div>,
    document.body
  );
}

ImageLightbox.propTypes = {
  src:     PropTypes.string.isRequired,
  name:    PropTypes.string.isRequired,
  onClose: PropTypes.func.isRequired,
};
