export const nameLanguage = (code: string, inLanguage: string): string => {
  try {
    const name = new Intl.DisplayNames([inLanguage], { type: 'language' }).of(code) ?? code;
    return `${name.slice(0, 1).toLocaleUpperCase(inLanguage)}${name.slice(1)}`;
  } catch {
    return code;
  }
};

const readLanguage = (code: string): Pick<Intl.Locale, 'language' | 'script'> => {
  try {
    return new Intl.Locale(code).maximize();
  } catch {
    return { language: code };
  }
};

export const findOfferedLanguage = (offered: readonly string[], wanted: readonly string[]): string | undefined => {
  for (const code of wanted) {
    const { language, script } = readLanguage(code);
    const related = offered.filter((option) => readLanguage(option).language === language);
    const exact = related.find((option) => option.toLowerCase() === code.toLowerCase());
    const sameScript = related.find((option) => readLanguage(option).script === script);
    const found = exact ?? sameScript ?? related[0];
    if (found) return found;
  }
  return undefined;
};
