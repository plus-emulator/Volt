const ID = /^[1-9]\d{0,9}$/;

export const isId = (text: string): boolean => ID.test(text);
