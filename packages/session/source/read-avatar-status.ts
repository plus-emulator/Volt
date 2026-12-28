import type { AvatarStatus } from '@volt/protocol';
import type { AvatarPlacement, Position, Posture } from '@volt/world';

const parseActions = (status: string): ReadonlyMap<string, string> =>
  new Map(
    status
      .split('/')
      .filter((action) => action !== '')
      .map((action) => {
        const [name = '', ...values] = action.split(' ');
        return [name, values.join(' ')];
      }),
  );

const parsePosition = (coordinates: string): Position => {
  const [x = 0, y = 0, z = 0] = coordinates.split(',').map(Number);
  return { x, y, z };
};

const choosePosture = (actions: ReadonlyMap<string, string>): Posture => {
  if (actions.has('mv')) return 'walk';
  if (actions.has('sit')) return 'sit';
  return actions.has('lay') ? 'lay' : 'stand';
};

export const readSignNumber = ({ status }: AvatarStatus): number | undefined => {
  const signNumber = parseActions(status).get('sign');
  return signNumber === undefined ? undefined : Number(signNumber);
};

export const readAvatarStatus = (avatar: AvatarStatus, now: number): AvatarPlacement => {
  const actions = parseActions(avatar.status);
  const destination = actions.get('mv');
  return {
    position: { x: avatar.x, y: avatar.y, z: avatar.z },
    step: destination === undefined ? undefined : { destination: parsePosition(destination), startedAt: now },
    posture: choosePosture(actions),
    postureHeight: Number.parseFloat(actions.get('sit') ?? actions.get('lay') ?? '0'),
    headRotation: avatar.headRotation,
    bodyRotation: avatar.bodyRotation,
  };
};
