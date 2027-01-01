import type { AvatarStatus } from '@volt/protocol';
import { type AvatarPlacement, type Movement, type Position, type Posture, STEP_MILLISECONDS } from '@volt/world';

const POSTURELESS_ACTIONS = new Set(['flatctrl', 'gst', 'sign', 'trd', 'wf']);

interface AvatarReading {
  readonly placement: AvatarPlacement;
  readonly gesture: string | undefined;
  readonly signNumber: number | undefined;
}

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

const STANDS_UP_ON_COMMAND = '1';

const choosePetPosture = (actions: ReadonlyMap<string, string>): string =>
  [...actions.keys()].findLast((name) => !POSTURELESS_ACTIONS.has(name)) ?? 'std';

const readMovement = ({ x, y, z }: AvatarStatus, destination: string | undefined, now: number): Movement => ({
  position: destination === undefined ? { x, y, z } : parsePosition(destination),
  step:
    destination === undefined ? undefined : { origin: { x, y, z }, startedAt: now, milliseconds: STEP_MILLISECONDS },
});

const continueStep = (previous: Movement | undefined, movement: Movement): Movement => {
  const isArriving = previous?.position.x === movement.position.x && previous.position.y === movement.position.y;
  return isArriving && !movement.step ? { ...movement, step: previous.step } : movement;
};

export const readAvatarStatus = (avatar: AvatarStatus, previous: Movement | undefined, now: number): AvatarReading => {
  const actions = parseActions(avatar.status);
  const signNumber = actions.get('sign');
  return {
    placement: {
      ...continueStep(previous, readMovement(avatar, actions.get('mv'), now)),
      posture: choosePosture(actions),
      petPosture: choosePetPosture(actions),
      postureHeight: Number.parseFloat(actions.get('sit') ?? actions.get('lay') ?? '0'),
      canStandUp: actions.get('sit')?.split(' ')[1] === STANDS_UP_ON_COMMAND,
      headRotation: avatar.headRotation,
      bodyRotation: avatar.bodyRotation,
      rightsLevel: Number(actions.get('flatctrl') ?? 0),
      isRoomGroupMember: avatar.roomGroupRole > 0,
    },
    gesture: actions.get('gst'),
    signNumber: signNumber === undefined ? undefined : Number(signNumber),
  };
};
