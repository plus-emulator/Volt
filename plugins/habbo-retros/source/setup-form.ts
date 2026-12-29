import type { PluginApi, ServerQuestion } from '@volt/plugin-api';
import { type Accessor, createSignal } from 'solid-js';
import {
  askSave,
  askSetup,
  type RewardLine,
  type SaveRequest,
  type SetupAnswer,
  type SetupView,
} from './generated/messages.ts';

interface SetupOutcome {
  readonly isGood: boolean;
  readonly text: string;
}

export interface SetupForm {
  readonly saved: Accessor<SetupView | undefined>;
  readonly draft: Accessor<SaveRequest | undefined>;
  readonly outcome: Accessor<SetupOutcome | undefined>;
  readonly isSaving: Accessor<boolean>;
  readonly change: (changes: Partial<SaveRequest>) => void;
  readonly addReward: (reward: RewardLine) => void;
  readonly removeReward: (reward: RewardLine) => void;
  readonly load: () => Promise<void>;
  readonly save: () => Promise<void>;
}

export const createSetupForm = ({ messages, text }: PluginApi): SetupForm => {
  const [saved, setSaved] = createSignal<SetupView>();
  const [draft, setDraft] = createSignal<SaveRequest>();
  const [outcome, setOutcome] = createSignal<SetupOutcome>();
  const [isSaving, setIsSaving] = createSignal(false);

  const change = (changes: Partial<SaveRequest>): void => {
    setOutcome(undefined);
    setDraft((known) => known && { ...known, ...changes });
  };

  const ask = async (question: ServerQuestion<SetupAnswer>): Promise<boolean> => {
    const answer = await messages.ask(question);
    if (!answer?.setup) {
      setOutcome({ isGood: false, text: text(`setup.error.${answer ? answer.error : 'no_answer'}`) });
      return false;
    }
    setSaved(answer.setup);
    setDraft({ ...answer.setup, apiKey: '', secret: '' });
    return true;
  };

  return {
    saved,
    draft,
    outcome,
    isSaving,
    change,
    addReward: (reward) =>
      change({ rewards: [...(draft()?.rewards ?? []), reward].toSorted((first, second) => first.day - second.day) }),
    removeReward: (reward) => change({ rewards: draft()?.rewards.filter((known) => known !== reward) ?? [] }),
    load: async () => {
      await ask(askSetup());
    },
    save: async () => {
      const request = draft();
      if (!request) return;
      setIsSaving(true);
      if (await ask(askSave(request))) setOutcome({ isGood: true, text: text('setup.saved') });
      setIsSaving(false);
    },
  };
};
