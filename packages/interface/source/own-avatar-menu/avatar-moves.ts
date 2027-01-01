const HIGHEST_NUMBER_SIGN = 10;

export const SIGNS = [
  ...Array.from({ length: HIGHEST_NUMBER_SIGN + 1 }, (_sign, score) => ({ title: String(score), drawing: score })),
  { title: 'Heart', drawing: '❤️' },
  { title: 'Skull', drawing: '💀' },
  { title: 'Exclamation mark', drawing: '❗' },
  { title: 'Football', drawing: '⚽' },
  { title: 'Smile', drawing: '🙂' },
  { title: 'Red card', drawing: '🟥' },
  { title: 'Yellow card', drawing: '🟨' },
];

export const PLAIN_DANCE_NUMBER = 1;

export const DANCES = [PLAIN_DANCE_NUMBER, 2, 3, 4] as const;
