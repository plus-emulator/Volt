import type { WiredVariable } from '@volt/world';
import { createSignal, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { ConfirmationCard } from '../confirmation-card/confirmation-card.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { useWiredTexts } from '../wired-texts.tsx';
import parts from './wired-parts.module.css';

interface ClearVariableProps {
  readonly variable: WiredVariable | undefined;
  readonly onClear: (variableId: string) => void;
}

export const ClearVariable = (props: ClearVariableProps) => {
  const text = useWiredTexts();
  const [pendingId, setPendingId] = createSignal<string | undefined>((previous) =>
    previous === props.variable?.id ? previous : undefined,
  );
  return (
    <span class={parts['danger']} data-part="danger">
      <PushButton
        label={text('wiredmenu.variable_overview.delete_all.title')}
        isDisabled={!props.variable}
        onPress={() => setPendingId(props.variable?.id)}
      >
        <ArtIcon name="wired-bin" title="" />
      </PushButton>
      <Show when={pendingId()} keyed>
        {(variableId) => (
          <ConfirmationCard
            frame="red"
            question={text('wiredmenu.variable_overview.delete_all.title')}
            consequence={text('wiredmenu.variable_overview.delete_all.desc')}
            confirmTitle={text('generic.ok')}
            onConfirm={() => props.onClear(variableId)}
            onClose={() => setPendingId(undefined)}
          />
        )}
      </Show>
    </span>
  );
};
