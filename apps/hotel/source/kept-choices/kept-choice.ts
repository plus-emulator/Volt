const KEY_PREFIX = 'volt.';

export const keepChoice = (key: string, choice: string): void => {
  try {
    localStorage.setItem(`${KEY_PREFIX}${key}`, choice);
  } catch (error) {
    reportError(error);
  }
};

export const readChoice = (key: string): string => {
  try {
    const choice = localStorage.getItem(`${KEY_PREFIX}${key}`);
    if (choice !== null) return choice;
    const earlierChoice = localStorage.getItem(key) ?? '';
    if (earlierChoice) keepChoice(key, earlierChoice);
    return earlierChoice;
  } catch {
    return '';
  }
};
