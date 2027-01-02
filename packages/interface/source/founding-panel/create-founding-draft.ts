import type { NewGroup } from '@volt/world';
import { createSignal, untrack } from 'solid-js';
import { findGroupFormPage } from '../group-form/group-form-page.ts';
import { matchGroupColors } from '../group-form/match-group-colors.ts';
import type { FoundingPanelProps } from './founding-panel-props.ts';

const NO_COLOR_ID = 0;

export const createFoundingDraft = (props: FoundingPanelProps) => {
  const [stepIndex, setStepIndex] = createSignal(0);
  const [draft, setDraft] = createSignal<NewGroup>(
    untrack(() => ({
      name: '',
      description: '',
      roomId: 0,
      badgePieces: props.options.badgePieces,
      firstColorId: NO_COLOR_ID,
      secondColorId: NO_COLOR_ID,
    })),
  );
  const change = (part: Partial<NewGroup>): void => {
    setDraft((previous) => ({ ...previous, ...part }));
  };
  const matchColorsToBadge = async (): Promise<void> => {
    change(matchGroupColors(await props.controls.groups.loadBadgeKit(), draft().badgePieces));
  };
  const changeStep = (chosenIndex: number): void => {
    setStepIndex(chosenIndex);
    if (findGroupFormPage(chosenIndex) === 'colors' && draft().firstColorId === NO_COLOR_ID) void matchColorsToBadge();
  };
  return { change, changeStep, draft, stepIndex };
};
