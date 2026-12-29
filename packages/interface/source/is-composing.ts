const COMPOSED_KEY_CODE = 229;

export const isComposing = (event: KeyboardEvent): boolean => event.isComposing || event.keyCode === COMPOSED_KEY_CODE;
