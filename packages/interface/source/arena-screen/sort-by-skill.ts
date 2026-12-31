export const sortBySkill = <Player extends { readonly level: number }>(players: readonly Player[]): readonly Player[] =>
  players.toSorted((first, second) => second.level - first.level);
