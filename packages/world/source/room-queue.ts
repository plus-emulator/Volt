export interface RoomQueue {
  readonly line: 'visitors' | 'spectators';
  readonly place: number;
  readonly isClubPlace: boolean;
  readonly canWatch: boolean;
}
