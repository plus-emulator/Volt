import type { Avatar } from '@volt/world';

export interface Portrait {
  readonly face: ImageData;
  readonly shirtColor: string;
}

export interface RoomView {
  readonly cameraShift: () => number;
  readonly locateSpeaker: (roomIndex: number) => number;
  readonly loadPortrait: (speaker: Pick<Avatar, 'figure' | 'kind'>) => Promise<Portrait | undefined>;
  readonly loadFigureImage: (avatar: Pick<Avatar, 'figure' | 'kind'>) => Promise<ImageData | undefined>;
}
