const chooseForm = (forms: readonly string[], amount: number): string =>
  (forms[amount] ?? forms.at(-1) ?? '').replaceAll('%%', String(amount));

const fillValue = (text: string, name: string, value: string | number): string =>
  text
    .replaceAll(/%(\w+)%/g, (place, filledBy: string) =>
      filledBy.toLowerCase() === name.toLowerCase() ? String(value) : place,
    )
    .replaceAll(/%\{(\w+)\|([^}]*)\}/g, (choice, chosenBy: string, forms: string) =>
      chosenBy.toLowerCase() === name.toLowerCase() ? chooseForm(forms.split('|'), Number(value)) : choice,
    );

export const fillText = (text: string, values: Readonly<Record<string, string | number>>): string =>
  Object.entries(values).reduce((filled, [name, value]) => fillValue(filled, name, value), text);
