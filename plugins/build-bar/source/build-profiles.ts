import type { PluginApi, ServerQuestion } from '@volt/plugin-api';
import { type Accessor, createMemo, createSignal } from 'solid-js';
import {
  askClearSlot,
  askOpen,
  askSelect,
  askSetSlot,
  type BarAnswer,
  type ProfileView,
  type SlotView,
} from './generated/messages.ts';

export interface BuildProfiles {
  readonly bar: Accessor<BarAnswer>;
  readonly active: Accessor<ProfileView | undefined>;
  readonly run: (question: ServerQuestion<BarAnswer>) => Promise<boolean>;
  readonly open: () => void;
  readonly select: (profileId: number) => void;
  readonly step: (distance: number) => void;
  readonly fillSlot: (furniture: SlotView) => void;
  readonly clearSlot: (slot: number) => void;
}

const EMPTY_BAR: BarAnswer = { error: '', profiles: [], active: 0, mostProfiles: 0, longestName: 0 };

export const createBuildProfiles = ({ messages, notices, text }: PluginApi): BuildProfiles => {
  const [bar, setBar] = createSignal(EMPTY_BAR);
  const active = createMemo(() => bar().profiles.find(({ id }) => id === bar().active));
  let lastQuestion: ServerQuestion<BarAnswer> | undefined;

  const run = async (question: ServerQuestion<BarAnswer>): Promise<boolean> => {
    lastQuestion = question;
    const answer = await messages.ask(question);
    if (!answer || answer.error) notices.show(text(`error.${answer?.error || 'no_answer'}`));
    if (answer && question === lastQuestion) setBar(answer);
    return answer?.error === '';
  };

  const select = (profileId: number): void => {
    if (profileId === bar().active) return;
    setBar((shown) => ({ ...shown, active: profileId }));
    void run(askSelect({ profileId }));
  };

  return {
    bar,
    active,
    run,
    select,
    open: () => void run(askOpen({ firstName: text('profile.next', { number: 1 }) })),
    step: (distance) => {
      const { profiles } = bar();
      const position = profiles.findIndex(({ id }) => id === bar().active) + distance;
      const next = profiles.at(position % profiles.length);
      if (next) select(next.id);
    },
    fillSlot: (furniture) => void run(askSetSlot({ profileId: bar().active, furni: furniture })),
    clearSlot: (slot) => void run(askClearSlot({ profileId: bar().active, slot })),
  };
};
