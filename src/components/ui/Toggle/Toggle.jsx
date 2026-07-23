import PropTypes from "prop-types";
import clsx from "clsx";

import "./Toggle.css";

/**
 * Toggle
 *
 * Custom switch component for boolean toggles.
 * Renders an accessible input checkbox styled as a sliding switch pill.
 */
export default function Toggle({
  id,
  checked,
  onChange,
  disabled = false,
  label = "",
}) {
  return (
    <div className={clsx("toggle-container", { "toggle-container--disabled": disabled })}>
      <label htmlFor={id} className="toggle-switch">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={onChange}
          disabled={disabled}
          className="toggle-switch__input"
        />
        <span className="toggle-switch__slider" />
      </label>
      {label && (
        <span className="toggle-label" htmlFor={id}>
          {label}
        </span>
      )}
    </div>
  );
}

Toggle.propTypes = {
  id: PropTypes.string.isRequired,
  checked: PropTypes.bool.isRequired,
  onChange: PropTypes.func.isRequired,
  disabled: PropTypes.bool,
  label: PropTypes.string,
};
