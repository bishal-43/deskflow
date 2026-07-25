import { useEffect, useState } from "react";

/**
 * useDebouncedValue
 *
 * Returns a copy of `value` that only updates `delayMs` after the
 * last change - used to avoid firing an API request on every
 * keystroke for free-text filter inputs (search, assignee, etc).
 *
 * @param {*} value
 * @param {number} delayMs
 *
 * @example
 * const [searchInput, setSearchInput] = useState("");
 * const debouncedSearch = useDebouncedValue(searchInput, 400);
 */
export function useDebouncedValue(value, delayMs) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timeoutId = setTimeout(() => setDebouncedValue(value), delayMs);
    return () => clearTimeout(timeoutId);
  }, [value, delayMs]);

  return debouncedValue;
}
