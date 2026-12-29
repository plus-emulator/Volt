import type { Avatar } from '@volt/world';

const FRONT_ROTATION = 2;

export const poseAvatar = ({ figure, kind }: Pick<Avatar, 'figure' | 'kind'>): Avatar => ({
  kind,
  figure,
  roomIndex: 0,
  accountId: 0,
  owner: undefined,
  name: '',
  gender: 'M',
  motto: '',
  groupId: 0,
  groupName: '',
  achievementScore: 0,
  danceNumber: 0,
  effectNumber: 0,
  carriedItemId: 0,
  isAsleep: false,
  isTyping: false,
  position: { x: 0, y: 0, z: 0 },
  step: undefined,
  posture: 'stand',
  postureHeight: 0,
  petPosture: '',
  headRotation: FRONT_ROTATION,
  bodyRotation: FRONT_ROTATION,
  rightsLevel: 0,
  isRoomGroupMember: false,
});
