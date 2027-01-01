import { type Accessor, createSignal } from 'solid-js';
import type { BuildProfiles } from './build-profiles.ts';

type BarPanelName = 'profiles' | 'options' | 'picker';

interface BarPanel {
  readonly name: BarPanelName;
  readonly slot?: number;
}

export interface BarPanelChoice {
  readonly shown: Accessor<BarPanel | undefined>;
  readonly show: (panel: BarPanel) => void;
  readonly close: () => void;
}

export const createBarPanelChoice = ({ bar }: BuildProfiles): BarPanelChoice => {
  const [choice, setChoice] = createSignal<BarPanel & { readonly profileId: number }>();
  return {
    shown: () => (choice()?.profileId === bar().active ? choice() : undefined),
    show: (panel) => {
      setChoice({ ...panel, profileId: bar().active });
    },
    close: () => {
      setChoice(undefined);
    },
  };
};
