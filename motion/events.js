// Bind each DOM listener to the lifetime of its section, including hot reloads.
export function listeners(signal) {
  return (target, event, handler, options = {}) => {
    target?.addEventListener(event, handler, { ...options, signal });
  };
}
