import { type Avatar, PLAIN_AVATAR } from '@volt/world';

const FRONT_ROTATION = 2;

export const poseAvatar = ({ figure, kind }: Pick<Avatar, 'figure' | 'kind'>): Avatar => ({
  ...PLAIN_AVATAR,
  kind,
  figure,
  roomIndex: 0,
  accountId: 0,
  name: '',
  gender: 'M',
  position: { x: 0, y: 0, z: 0 },
  headRotation: FRONT_ROTATION,
  bodyRotation: FRONT_ROTATION,
});
