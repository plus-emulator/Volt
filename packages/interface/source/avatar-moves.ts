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

export const DANCES = [
  { danceNumber: PLAIN_DANCE_NUMBER, title: 'Dance' },
  { danceNumber: 2, title: 'Pogo Mogo' },
  { danceNumber: 3, title: 'Duck Funk' },
  { danceNumber: 4, title: 'The Rollie' },
] as const;
