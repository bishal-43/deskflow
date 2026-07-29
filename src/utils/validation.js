/**
 * validation
 *
 * Small, dependency-free rule-based validator for form fields. Each
 * rule is a `(value) => string | null` function; `validateFields`
 * runs a field's rules in order and stops at the first failure, so
 * forms show one message per field instead of stacking them.
 *
 * Kept intentionally minimal - this isn't a form library, just
 * enough to avoid re-writing the same `if (!value.trim())` checks in
 * every form (see `useTicketSubmissionForm` for a live example).
 *
 * @example
 * const schema = {
 *   title: [validators.required("Title is required.")],
 * };
 * const errors = validateFields({ title: "" }, schema);
 * // { title: "Title is required." }
 */
export const validators = {
  required:
    (message = "This field is required.") =>
    (value) => {
      if (value === undefined || value === null) return message;
      if (typeof value === "string" && value.trim() === "") return message;
      return null;
    },

  maxLength: (max, message) => (value) =>
    typeof value === "string" && value.length > max
      ? (message ?? `Must be ${max} characters or fewer.`)
      : null,
};

/**
 * @param {Record<string, unknown>} values
 * @param {Record<string, Array<(value: unknown) => string | null>>} schema
 * @returns {Record<string, string>} errors keyed by field name
 */
export function validateFields(values, schema) {
  const errors = {};

  Object.entries(schema).forEach(([field, rules]) => {
    for (const rule of rules) {
      const message = rule(values[field]);
      if (message) {
        errors[field] = message;
        break;
      }
    }
  });

  return errors;
}
