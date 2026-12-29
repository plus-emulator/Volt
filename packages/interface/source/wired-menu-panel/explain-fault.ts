interface FaultExplanation {
  readonly title: string;
  readonly explanation: string;
}

const EXPLANATIONS: Readonly<Record<string, FaultExplanation>> = {
  EXECUTION_CAP: {
    title: 'Too much Wired at once',
    explanation: 'The room reached its Wired load, so some stacks did not run. Trigger fewer stacks at the same time.',
  },
  DELAYED_EVENTS_CAP: {
    title: 'Too many delayed actions',
    explanation: 'Too many actions were waiting for their delay, so new ones were dropped.',
  },
  EXECUTOR_OVERLOAD: {
    title: 'The hotel could not keep up',
    explanation: 'Wired in this room took longer than the hotel allows.',
  },
  MARKED_AS_HEAVY: {
    title: 'Heavy room',
    explanation: 'The room used much Wired for a long time, so the hotel limits it.',
  },
  KILLED: { title: 'Wired was stopped', explanation: 'The hotel stopped the Wired of this room to protect itself.' },
  RECURSION_TIMEOUT: {
    title: 'Stacks kept starting each other',
    explanation: 'A chain of stacks became too long and was cut off. Look for signals that go round in a circle.',
  },
  TOO_MANY_VARIABLES: {
    title: 'Too many variables',
    explanation: 'The room holds as many kept variables as it may. Remove one before you add another.',
  },
  TRANSACTION_FAILURE: {
    title: 'A Wired trade failed',
    explanation: 'A chest or contract could not give what it promised. The log says why.',
  },
  PLACEMENT_FAILURE: {
    title: 'Furniture could not be placed',
    explanation: 'Wired tried to put furniture on a tile where it does not fit.',
  },
  VARIABLE_FX_LIMIT: {
    title: 'Too many variable displays',
    explanation: 'More variables are shown in the room than the hotel allows.',
  },
  GROUP_INVITATION_LIMIT: {
    title: 'Too many group invitations',
    explanation: 'Wired invited players to a group more often than the hotel allows.',
  },
  CAMERA_NOT_CONTROLLED: {
    title: 'The camera was not taken over',
    explanation: 'A box moved the camera of a player before another box took it over.',
  },
  CINEMATIC_SPEECH_LIMIT: {
    title: 'Too much speech in a scene',
    explanation: 'A scene showed more lines than the hotel allows.',
  },
  TRAX_PACK_NOT_IN_ROOM: {
    title: 'A sound pack is missing',
    explanation: 'Wired played a sample from a sound pack that is not in this room.',
  },
};

export const explainFault = (name: string): FaultExplanation =>
  EXPLANATIONS[name] ?? { title: name, explanation: 'This hotel reports a fault that this client does not know.' };
