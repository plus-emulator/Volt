import { hasChosenColor, type RecolorScope, type Room, readChosenColor } from '@volt/world';
import { createMemo, createSignal, Loading } from 'solid-js';
import { ColorChoice } from '../color-choice/color-choice.tsx';
import { followSource } from '../follow-source.ts';
import { followFurniture } from '../live-panels/follow-furniture.ts';
import type { LivePanelProps } from '../live-panels/live-panel-props.ts';
import { loadPanelArt } from '../panel-art.ts';
import { LookButton } from '../look-button/look-button.tsx';
import { Panel } from '../panel/panel.tsx';
import { SelectField, type SelectOption } from '../select-field/select-field.tsx';
import { Well } from '../well/well.tsx';
import { writeColorCode } from '../write-color.ts';
import styles from './recolor-panel.module.css';
import { RecolorPreview } from './recolor-preview.tsx';

const SCOPES: readonly SelectOption<RecolorScope>[] = [
  { value: 'one', title: 'Only this one' },
  { value: 'sameColor', title: 'Everything in this colour' },
  { value: 'sameType', title: 'Everything of this kind' },
  { value: 'sameTypeAndColor', title: 'This kind in this colour' },
];

const listRoomColors = (room: Room): string =>
  [...room.floorFurniture.values()]
    .filter(hasChosenColor)
    .map(readChosenColor)
    .toSorted((first, second) => first - second)
    .map((color) => writeColorCode(color).toUpperCase())
    .join(' ');

interface ColorWellProps {
  readonly title: string;
  readonly size: 'palette' | 'roomColors';
  readonly hexCodes: readonly string[];
  readonly chosenCode: string;
  readonly onChoose: (hexCode: string) => void;
}

const ColorWell = (props: ColorWellProps) => (
  <>
    <p>{props.title}</p>
    <Well>
      <div class={styles[props.size]}>
        <Loading>
          <ColorChoice
            options={props.hexCodes.map((hexCode) => ({ hexCode, name: `#${hexCode}` }))}
            chosenCode={props.chosenCode}
            onChoose={props.onChoose}
          />
        </Loading>
      </div>
    </Well>
  </>
);

export const RecolorPanel = (props: LivePanelProps) => {
  loadPanelArt('recolor');
  const { building, contents, room } = props.controls;
  const furniture = followFurniture(props);
  const typeId = createMemo(() => furniture().typeId);
  const palette = createMemo(() => contents.loadRecolorPalette(typeId()));
  const roomColors = followSource(room, listRoomColors);
  const [colorCode, setColorCode] = createSignal(() => writeColorCode(readChosenColor(furniture())).toUpperCase());
  const [scope, setScope] = createSignal<RecolorScope>('one');
  const shownRoomColors = () => [...new Set(roomColors().split(' '))].filter((code) => palette().includes(code));
  const recolor = (): void =>
    contents.settings.recolor({
      furnitureId: props.furnitureId,
      scope: scope(),
      color: Number.parseInt(colorCode(), 16),
    });
  return (
    <Panel title="Change the colour" rules={{ place: 'center' }} onClose={props.onClose}>
      <div class={styles['recolor']}>
        <p>Preview</p>
        <RecolorPreview
          furniture={furniture()}
          chosenCode={colorCode()}
          loadFurniturePainter={building.loadFurniturePainter}
        />
        <ColorWell
          title="Palette"
          size="palette"
          hexCodes={palette()}
          chosenCode={colorCode()}
          onChoose={setColorCode}
        />
        <ColorWell
          title="Room colours"
          size="roomColors"
          hexCodes={shownRoomColors()}
          chosenCode={colorCode()}
          onChoose={setColorCode}
        />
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
