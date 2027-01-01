import { RECOLOR_SCOPES, type RecolorScope, readChosenColor } from '@volt/world';
import { createMemo, createSignal, Loading } from 'solid-js';
import { ColorChoice } from '../color-choice/color-choice.tsx';
import { followFurniture } from '../follow-furniture.ts';
import type { FurniturePanelProps } from '../furniture-panel-props.ts';
import { loadPanelArt } from '../panel-art.ts';
import { LookButton } from '../look-button/look-button.tsx';
import { Panel } from '../panel/panel.tsx';
import { SelectField, type SelectOption } from '../select-field/select-field.tsx';
import { Well } from '../well/well.tsx';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { writeColorCode } from '../write-color.ts';
import styles from './recolor-panel.module.css';
import { RecolorPreview } from './recolor-preview.tsx';
import { followRoomColors } from './room-colors.ts';

const SCOPE_TEXTS: Readonly<Record<RecolorScope, WindowTextKey>> = {
  one: 'furniture.recolor.scope.0',
  sameColor: 'furniture.recolor.scope.1',
  sameType: 'furniture.recolor.scope.2',
  sameTypeAndColor: 'furniture.recolor.scope.3',
};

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
            look="swatch"
            options={props.hexCodes.map((hexCode) => ({ hexCode, name: `#${hexCode}` }))}
            chosenCode={props.chosenCode}
            onChoose={props.onChoose}
          />
        </Loading>
      </div>
    </Well>
  </>
);

interface ScopeChoiceProps {
  readonly scope: RecolorScope;
  readonly canApply: boolean;
  readonly onChange: (scope: RecolorScope) => void;
  readonly onApply: () => void;
}

const ScopeChoice = (props: ScopeChoiceProps) => {
  const text = useWindowTexts();
  const scopes = (): readonly SelectOption<RecolorScope>[] =>
    RECOLOR_SCOPES.map((value) => ({ value, title: text(SCOPE_TEXTS[value]) }));
  return (
    <div class={styles['scope']}>
      <SelectField
        look="boxed"
        title={text('furniture.recolor.scope')}
        options={scopes()}
        value={props.scope}
        onChange={props.onChange}
      />
      <LookButton look="thick" isMainAction isDisabled={!props.canApply} onPress={props.onApply}>
        {text('furniture.recolor.apply')}
      </LookButton>
    </div>
  );
};

export const RecolorPanel = (props: FurniturePanelProps<'building' | 'contents' | 'room'>) => {
  const text = useWindowTexts();
  loadPanelArt('recolor');
  const { building, contents, room } = props.controls;
  const furniture = followFurniture(props);
  const typeId = createMemo(() => furniture().typeId);
  const palette = createMemo(() => contents.loadRecolorPalette(typeId()));
  const roomColors = followRoomColors(room, furniture);
  const [colorCode, setColorCode] = createSignal(() => writeColorCode(readChosenColor(furniture())).toUpperCase());
  const [scope, setScope] = createSignal<RecolorScope>('one');
  const shownRoomColors = () => roomColors().filter((code) => palette().includes(code));
  const recolor = (): void =>
    contents.settings.recolor({
      furnitureId: props.furnitureId,
      scope: scope(),
      color: Number.parseInt(colorCode(), 16),
    });
  return (
    <Panel title={text('furniture.recolor.title')} rules={{ place: 'center' }} onClose={props.onClose}>
      <div class={styles['recolor']}>
        <p>{text('furniture.recolor.preview')}</p>
        <RecolorPreview
          furniture={furniture()}
          chosenCode={colorCode()}
          loadFurniturePainter={building.loadFurniturePainter}
        />
        <ColorWell
          title={text('furniture.recolor.palette')}
          size="palette"
          hexCodes={palette()}
          chosenCode={colorCode()}
          onChoose={setColorCode}
        />
        <ColorWell
          title={text('furniture.recolor.room_colors')}
          size="roomColors"
          hexCodes={shownRoomColors()}
          chosenCode={colorCode()}
          onChoose={setColorCode}
        />
        <ScopeChoice scope={scope()} canApply={palette().includes(colorCode())} onChange={setScope} onApply={recolor} />
      </div>
    </Panel>
  );
};
