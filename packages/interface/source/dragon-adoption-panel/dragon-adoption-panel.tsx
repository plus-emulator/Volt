import { type AdoptionStatus, DRAGON_COLORS, type DragonColor } from '@volt/world';
import { createMemo, createSignal, onSettled, Show } from 'solid-js';
import { ConfirmedButton } from '../confirmed-button/confirmed-button.tsx';
import type { DragonAdoptionControls } from '../dragon-adoption-controls.ts';
import { followSource } from '../follow-source.ts';
import { Panel } from '../panel/panel.tsx';
import { PanelBody } from '../panel-body/panel-body.tsx';
import type { ProductPreviewOpener } from '../product-preview.ts';
import { ProductStage } from '../product-stage/product-stage.tsx';
import { RadioField } from '../radio-field/radio-field.tsx';
import type { SelectOption } from '../select-field/select-field.tsx';
import styles from './dragon-adoption-panel.module.css';

interface DragonAdoptionPanelProps {
  readonly controls: DragonAdoptionControls;
  readonly openPreview: ProductPreviewOpener;
  readonly onClose: () => void;
}

const DRAGON_TYPE = 37;
const DRAGON_TINT = 'ffffff';
const COLOR_OPTIONS: readonly SelectOption<DragonColor>[] = [
  { value: 'blue', title: 'Blue' },
  { value: 'purple', title: 'Purple' },
];
const STATUS_TEXTS: Readonly<Record<AdoptionStatus, string>> = {
  checking: 'Loading…',
  open: 'Choose the dragon you want. You can adopt only one, and it is free.',
  asking: 'Asking the hotel…',
  failed: 'That did not work. Try again.',
  adopted: 'You adopted your dragon. Look for it among the pets in your inventory.',
  closed: 'You cannot adopt a dragon right now.',
};

export const DragonAdoptionPanel = (props: DragonAdoptionPanelProps) => {
  const { adoption, commands } = props.controls;
  const [color, setColor] = createSignal<DragonColor>('blue');
  const status = followSource(adoption, (source) => source.status);
  const canAdopt = () => status() === 'open' || status() === 'failed';
  const dragon = createMemo(() => ({
    kind: 'pet' as const,
    typeId: DRAGON_TYPE,
    variant: `${DRAGON_TYPE} ${DRAGON_COLORS.indexOf(color())} ${DRAGON_TINT}`,
  }));
  onSettled(commands.check);
  return (
    <Panel title="Adopt a cursed dragon" frame="plum" onClose={props.onClose}>
      <PanelBody>
        <Show when={status() !== 'adopted'}>
          <div class={styles['stage']}>
            <ProductStage canTurn product={dragon()} groupLook={undefined} openPreview={props.openPreview} />
          </div>
        </Show>
        <p>{STATUS_TEXTS[status()]}</p>
        <Show when={canAdopt()}>
          <RadioField isInRow title="Colour" options={COLOR_OPTIONS} value={color()} onChange={setColor} />
          <ConfirmedButton
            title="Adopt"
            question={`Adopt the ${color()} dragon?`}
            consequence="You cannot change your mind later."
            onConfirm={() => commands.adopt(color())}
          />
        </Show>
      </PanelBody>
    </Panel>
  );
};
