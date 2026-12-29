export const readHeapBytes = (): number | undefined => {
  const memory: unknown = 'memory' in performance ? performance.memory : undefined;
  return typeof memory === 'object' &&
    memory !== null &&
    'usedJSHeapSize' in memory &&
    typeof memory.usedJSHeapSize === 'number'
    ? memory.usedJSHeapSize
    : undefined;
};
