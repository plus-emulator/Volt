export const readChoice = (key: string): string => {
  try {
    return localStorage.getItem(key) ?? '';
  } catch {
    return '';
  }
};

export const keepChoice = (key: string, choice: string): void => {
  try {
    localStorage.setItem(key, choice);
  } catch (error) {
    reportError(error);
  }
};
