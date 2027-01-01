export const PLAYER_TYPE = 1;

export const HOLDER_TYPES = [
  { type: PLAYER_TYPE, name: 'user', kind: 'player' },
  { type: 2, name: 'pet', kind: 'pet' },
  { type: 4, name: 'bot', kind: 'bot' },
] as const;
