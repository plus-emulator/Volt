export const NUMBERS = {
  sorting: 0,
  columnCount: 1,
  columnTypes: 2,
  hasFilter: 6,
  hasComparison: 7,
  operandOption: 8,
  nameCount: 9,
  tileX: 10,
  tileY: 11,
  shift: 12,
  altitude: 13,
  columnWidths: 14,
  pageLength: 18,
} as const;

export const PARTS = { title: 0, description: 1, columnNames: 2, operand: 6, variableNames: 7 } as const;

export const SLOTS = { filter: 0, operand: 1, namedVariables: 2 } as const;
