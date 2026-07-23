import { forwardRef } from "react";
import PropTypes from "prop-types";
import clsx from "clsx";

import "./Input.css";

/**
 * Input
 *
 * Labeled, controlled text input with built-in error and required
 * states. Intended for use inside forms alongside `Select`. Renders with
 * forwardRef to integrate with form libraries like React Hook Form.
 */
const Input = forwardRef(({
  id,
  label = "",
  type = "text",
  placeholder = "",
  value,
  onChange,
  error = "",
  required = false,
  disabled = false,
  fullWidth = true,
  ...props
}, ref) => {
  return (
    <div
      className={clsx("input-group", {
        "input-group--full": fullWidth,
      })}
    >
      {label && (
        <label
          htmlFor={id}
          className="input-group__label"
        >
          {label}

          {required && (
            <span className="input-group__required">*</span>
          )}
        </label>
      )}

      <input
        ref={ref}
        id={id}
        className={clsx("input", {
          "input--error": error,
        })}
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        disabled={disabled}
        {...props}
      />

      {error && (
        <p className="input-group__error">
          {error}
        </p>
      )}
    </div>
  );
});

Input.displayName = "Input";

Input.propTypes = {
  id: PropTypes.string.isRequired,

  label: PropTypes.string,

  type: PropTypes.oneOf([
    "text",
    "email",
    "password",
    "number",
    "search",
    "tel",
  ]),

  placeholder: PropTypes.string,

  value: PropTypes.oneOfType([
    PropTypes.string,
    PropTypes.number,
  ]),

  onChange: PropTypes.func,

  error: PropTypes.string,

  required: PropTypes.bool,

  disabled: PropTypes.bool,

  fullWidth: PropTypes.bool,
};

export default Input;

