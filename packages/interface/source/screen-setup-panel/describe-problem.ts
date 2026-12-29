const PROBLEMS: ReadonlyMap<number, string> = new Map([
  [2, 'The title is too long.'],
  [3, 'The text is too long.'],
  [4, 'The text on a button is too long.'],
  [5, 'The name of the group is too long.'],
  [6, 'You may not change Wired in this room.'],
  [7, 'This furniture is no longer in the room.'],
  [10, 'Name the group with small letters, digits and underscores.'],
  [19, 'Choose at least one key.'],
  [23, 'Name the window with small letters, digits and underscores.'],
  [24, 'Another window in this room has that name.'],
  [25, 'Add 1 to 20 choices.'],
  [26, 'Name a choice with small letters, digits and underscores.'],
  [27, 'Two choices have the same name.'],
  [28, 'Write a text of one line for every choice.'],
]);

export const describeProblem = (problem: number): string =>
  PROBLEMS.get(problem) ?? 'The hotel refused these settings.';
