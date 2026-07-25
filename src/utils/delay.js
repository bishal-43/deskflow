/**
 * Helper to return a Promise that resolves after a specified duration in milliseconds.
 * Can optionally resolve to a specified value.
 *
 * @param {number} ms - Delay in milliseconds
 * @returns {Promise<void>}
 */
export const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Helper to return a Promise that resolves to a specified value after a delay.
 *
 * @template T
 * @param {T} value - Value to resolve with
 * @param {number} [ms=500] - Delay in milliseconds
 * @returns {Promise<T>}
 */
export const delayWithValue = (value, ms = 500) =>
  new Promise((resolve) => setTimeout(() => resolve(value), ms));
