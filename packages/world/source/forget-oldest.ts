export const forgetOldest = <Key, Value>(map: Map<Key, Value>, mostKept: number): void => {
  for (const key of map.keys()) {
    if (map.size <= mostKept) return;
    map.delete(key);
  }
};
