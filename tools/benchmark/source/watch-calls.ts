export const watchCalls = <Owner extends object>(
  owner: Owner,
  methodName: keyof Owner,
  onCall: (caller: unknown, input: readonly unknown[], milliseconds: number) => void,
): void => {
  const method: unknown = Reflect.get(owner, methodName);
  if (typeof method !== 'function') throw new Error(`${String(methodName)} is not a method`);
  const watchedMethod = new Proxy(method, {
    apply: (target, caller: unknown, input: unknown[]) => {
      const startedAt = performance.now();
      const result: unknown = Reflect.apply(target, caller, input);
      onCall(caller, input, performance.now() - startedAt);
      return result;
    },
  });
  Object.defineProperty(owner, methodName, { value: watchedMethod });
};
