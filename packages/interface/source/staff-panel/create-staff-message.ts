import { type Accessor, createSignal } from 'solid-js';

interface StaffMessage {
  readonly text: Accessor<string>;
  readonly setText: (text: string) => void;
  readonly problem: Accessor<string | undefined>;
  readonly forgetProblem: () => void;
  readonly finish: (send: (text: string) => void) => void;
}

export const createStaffMessage = (): StaffMessage => {
  const [text, setText] = createSignal('');
  const [problem, setProblem] = createSignal<string>();
  return {
    text,
    setText,
    problem,
    forgetProblem: () => setProblem(undefined),
    finish: (send) => {
      const written = text().trim();
      if (written === '') setProblem('You must input a message to the user');
      else send(written);
    },
  };
};
