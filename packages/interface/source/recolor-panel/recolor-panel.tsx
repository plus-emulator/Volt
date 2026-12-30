import { readChosenColor, type RecolorScope } from '@volt/world';
import { createMemo, createSignal, Loading } from 'solid-js';
import { ColorChoice } from '../color-choice/color-choice.tsx';
import { followFurniture } from '../live-panels/follow-furniture.ts';
import type { LivePanelProps } from '../live-panels/live-panel-props.ts';
import { LookButton } from '../look-button/look-button.tsx';
import { Panel } from '../panel/panel.tsx';

import { SelectField, type SelectOption } from '../select-field/select-field.tsx';
import { Well } from '../well/well.tsx';
import { writeColorCode } from '../write-color.ts';
import styles from './recolor-panel.module.css';

const SCOPES: readonly SelectOption<RecolorScope>[] = [
  { value: 'one', title: 'Only this one' },
  { value: 'sameColor', title: 'Everything in this colour' },
  { value: 'sameType', title: 'Everything of this kind' },
  { value: 'sameTypeAndColor', title: 'This kind in this colour' },
];

export const RecolorPanel = (props: LivePanelProps) => {
  const { loadRecolorPalette, settings } = props.controls.contents;
  const furniture = followFurniture(props);
  const typeId = createMemo(() => furniture().typeId);
  const palette = createMemo(() => loadRecolorPalette(typeId()));
  const [colorCode, setColorCode] = createSignal(() => writeColorCode(readChosenColor(furniture())).toUpperCase());
  const [scope, setScope] = createSignal<RecolorScope>('one');
  const recolor = (): void =>
    settings.recolor({
      furnitureId: props.furnitureId,
      scope: scope(),
      color: Number.parseInt(colorCode(), 16),
    });
  return (
    <Panel title="Change the colour" rules={{ place: 'center' }} onClose={props.onClose}>
      <div class={styles['recolor']}>
        <p>Palette</p>
        <Well>
          <div class={styles['palette']}>
            <Loading>
              <ColorChoice
                options={palette().map((hexCode) => ({ hexCode, name: `#${hexCode}` }))}
                chosenCode={colorCode()}
                onChoose={setColorCode}
              />
            </Loading>
          </div>
        </Well>
        <div class={styles['scope']}>
          <SelectField look="boxed" title="Change" options={SCOPES} value={scope()} onChange={setScope} />
          <LookButton look="thick" isMainAction onPress={recolor}>
            Apply
          </LookButton>
        </div>
      </div>
    </Panel>
  );
};
