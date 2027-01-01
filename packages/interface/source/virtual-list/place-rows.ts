export const placeRows = (list: Element, rows: readonly unknown[]): void => {
  const shownRows = new Set(rows);
  for (const row of [...list.children].filter((child) => !shownRows.has(child))) row.remove();
  for (const [place, row] of rows.entries()) {
    const occupant = list.children[place] ?? null;
    if (row instanceof Element && row !== occupant) list.insertBefore(row, occupant);
  }
};
