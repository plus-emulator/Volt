import type { LinkConnection, LinkNetwork } from '@volt/world';
import { createMemo, createSignal, For, Show } from 'solid-js';
import { ButtonRow } from '../button-row/button-row.tsx';
import { ConfirmationButtons } from '../confirmation-buttons/confirmation-buttons.tsx';
import { createConfirmation } from '../create-confirmation.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { TextField } from '../text-field/text-field.tsx';
import { Well } from '../well/well.tsx';
import styles from './link-panel.module.css';

interface NetworkPageProps {
  readonly network: LinkNetwork;
  readonly connections: readonly LinkConnection[] | undefined;
  readonly onRename: (name: string) => void;
  readonly onDelete: () => void;
  readonly onVisit: (roomId: number) => void;
  readonly onBack: () => void;
}

const LONGEST_NAME = 255;
const SILENCE_NOTICE = 'The hotel did not answer.';

export const NetworkPage = (props: NetworkPageProps) => {
  const savedName = createMemo(() => props.network.name);
  const [name, setName] = createSignal(() => savedName());
  const deletion = createConfirmation(SILENCE_NOTICE);
  return (
    <>
      <div class={styles['row']}>
        <TextField type="text" label="Name of the network" text={name()} longestText={LONGEST_NAME} onInput={setName} />
        <PushButton isDisabled={name().trim() === '' || name() === savedName()} onPress={() => props.onRename(name())}>
          Rename
        </PushButton>
      </div>
      <Well>
        <ul class={styles['list']}>
          <Show when={props.connections} fallback={<li>Loading…</li>}>
            {(connections) => (
              <For each={connections()} fallback={<li>No link uses this network.</li>}>
                {({ furnitureId, isHearingOwnRoom, roomId, roomName }) => (
                  <li class={styles['row']}>
                    <span class={styles['name']} title={`Link ${furnitureId}`}>
                      {roomName || 'In an inventory'}
                    </span>
                    <Show when={isHearingOwnRoom}>
                      <span>Receives its own messages</span>
                    </Show>
                    <PushButton isDisabled={roomId === 0} onPress={() => props.onVisit(roomId)}>
                      Visit
                    </PushButton>
                  </li>
                )}
              </For>
            )}
          </Show>
        </ul>
      </Well>
      <Show when={deletion.stage() !== 'choosing'}>
        <p>This disconnects every link that uses the network. It cannot be undone.</p>
      </Show>
      <ButtonRow>
        <PushButton onPress={props.onBack}>Back</PushButton>
        <ConfirmationButtons
          title="Delete network"
          confirmation={deletion}
          onStart={deletion.ask}
          onConfirm={() => deletion.send(props.onDelete)}
        />
      </ButtonRow>
    </>
  );
};
