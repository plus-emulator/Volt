import type { Quest } from '@volt/world';
import { createSignal, untrack } from 'solid-js';

type Prompt = 'first' | 'nudge' | 'pictures' | 'updated';

export const createQuestPrompt = (quest: () => Quest) => {
  const [shown, setShown] = createSignal<{ readonly quest: Quest; readonly prompt: Prompt }>({
    quest: untrack(quest),
    prompt: 'first',
  });
  const prompt = (): Prompt => (shown().quest === quest() ? shown().prompt : 'updated');
  const showPrompt = (next: Prompt): void => {
    setShown({ quest: quest(), prompt: next });
  };
  return { prompt, showPrompt };
};
