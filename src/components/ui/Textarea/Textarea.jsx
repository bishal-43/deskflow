import PropTypes from "prop-types";
import clsx from "clsx";
import "./Textarea.css";

/**
 * Textarea
 *
 * Labeled, controlled multi-line text input with the same error/
 * required/disabled conventions as `Input`, for longer free-text
 * fields (e.g. a ticket description).
 *
 * @param {string} id - Required, used to associate the `<label>`.
 * @param {string} [label]
 * @param {string} [placeholder]
 * @param {string} [value]
 * @param {(e: React.ChangeEvent) => void} [onChange]
 * @param {string} [error] - Validation message; renders red border + helper text.
 * @param {boolean} [required=false]
 * @param {boolean} [disabled=false]
 * @param {boolean} [fullWidth=true]
 * @param {number} [rows=4]
 *
 * @example
 * <Textarea
 *   id="description"
 *   label="Description"
 *   value={description}
 *   onChange={(e) => setDescription(e.target.value)}
 *   required
 * />
 */
export default function Textarea({
  id,
  label = "",
  placeholder = "",
  value = "",
  onChange,
  error = "",
  required = false,
  disabled = false,
  fullWidth = true,
  rows = 4,
}) {
  return (
    <div
      className={clsx("textarea-group", {
        "textarea-group--full": fullWidth,
      })}
    >
      {label && (
        <label
          htmlFor={id}
          className="textarea-group__label"
        >
          {label}

          {required && (
            <span className="textarea-group__required">*</span>
          )}
        </label>
      )}

      <textarea
        id={id}
        className={clsx("textarea", {
          "textarea--error": error,
        })}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        disabled={disabled}
        rows={rows}
        aria-invalid={error ? "true" : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
      />

      {error && (
        <p id={`${id}-error`} className="textarea-group__error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

Textarea.propTypes = {
  id: PropTypes.string.isRequired,

  label: PropTypes.string,

  placeholder: PropTypes.string,

  value: PropTypes.string,

  onChange: PropTypes.func,

  error: PropTypes.string,

  required: PropTypes.bool,

  disabled: PropTypes.bool,

  fullWidth: PropTypes.bool,

  rows: PropTypes.number,
};
