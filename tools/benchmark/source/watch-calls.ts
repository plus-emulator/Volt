export const watchCalls = <Owner extends object>(
  owner: Owner,
  methodName: keyof Owner,
  onCall: (caller: unknown) => void,
): void => {
  const method: unknown = Reflect.get(owner, methodName);
  if (typeof method !== 'function') throw new Error(`${String(methodName)} is not a method`);
  const watchedMethod = new Proxy(method, {
    apply: (target, caller: unknown, input) => {
      Reflect.apply(target, caller, input);
      onCall(caller);
    },
  });
  Object.defineProperty(owner, methodName, { value: watchedMethod });
};
