const listeners = new Set();

/**
 * Subscribe to global backend error events.
 * @param {(err: { id: string, status: number|string, title: string, message: string, endpoint?: string, method?: string, timestamp: number }) => void} listener
 * @returns {() => void} unsubscribe function
 */
export const subscribeBackendErrors = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

/**
 * Emit a backend error to be displayed by the global error popup.
 */
export const emitBackendError = ({
  status = "ERROR",
  title = "Request Failed",
  message = "An unexpected backend error occurred.",
  endpoint,
  method,
}) => {
  const payload = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    status,
    title,
    message,
    endpoint,
    method,
    timestamp: Date.now(),
  };

  listeners.forEach((listener) => {
    try {
      listener(payload);
    } catch {
      // Ignore listener errors
    }
  });
};
