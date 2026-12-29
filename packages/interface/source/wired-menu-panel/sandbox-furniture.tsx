import { createSignal, Show } from 'solid-js';
import type { FoundFurniture } from '../building-controls.ts';
import { ButtonRow } from '../button-row/button-row.tsx';
import { FurniturePicker } from '../furniture-picker/furniture-picker.tsx';
import { LabelledField } from '../labelled-field/labelled-field.tsx';
import { NumberField } from '../number-field/number-field.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { TextField } from '../text-field/text-field.tsx';
import type { WiredChestControls } from '../wired-chest-controls.ts';
import styles from './wired-menu-panel.module.css';

const MOST_FURNITURE = 500;
const POSTER_CLASS = 'poster';
const LONGEST_POSTER_ID = 20;

export const SandboxFurniture = (props: { readonly controls: WiredChestControls }) => {
  const { building, commands } = props.controls;
  const [picked, setPicked] = createSignal<FoundFurniture>();
  const [amount, setAmount] = createSignal(1);
  const [posterId, setPosterId] = createSignal('');
  const isPoster = () => picked()?.className === POSTER_CLASS;
  const request = (): void => {
    const furniture = picked();
    if (!furniture) return;
    const { kind, typeId } = furniture;
    commands.requestSandboxFurniture({ kind, typeId, posterId: isPoster() ? posterId().trim() : '' }, amount());
  };
  return (
    <>
      <h3 class={styles['heading']}>Give yourself furniture for this sandbox</h3>
      <FurniturePicker loadSearch={building.loadSearch} picked={picked()} onPick={setPicked} />
      <Show when={isPoster()}>
        <LabelledField title="Number of the poster">
          <TextField
            type="text"
            label="Number of the poster"
            longestText={LONGEST_POSTER_ID}
            text={posterId()}
            onInput={setPosterId}
          />
        </LabelledField>
      </Show>
      <NumberField title="How many" least={1} most={MOST_FURNITURE} value={amount()} onChange={setAmount} />
      <ButtonRow>
        <PushButton isDisabled={!picked() || (isPoster() && !posterId().trim())} onPress={request}>
          Give it to me
        </PushButton>
      </ButtonRow>
    </>
  );
};
