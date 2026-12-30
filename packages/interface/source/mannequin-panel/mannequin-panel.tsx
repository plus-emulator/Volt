import { isRoomOwner, readMannequin, wearClothes } from '@volt/world';
import { createSignal, Match, Switch } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { followFurniture } from '../live-panels/follow-furniture.ts';
import type { LivePanelProps } from '../live-panels/live-panel-props.ts';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './mannequin-panel.module.css';
import { OutfitPreview, SavingView, StylingView, VisitView } from './mannequin-views.tsx';

const MANNEQUIN_RULES: WindowRules = { size: [388, 220], place: 'center', margins: [36, 3, 3] };

export const MannequinPanel = (props: LivePanelProps) => {
  loadPanelArt('mannequin');
  const text = useWindowTexts();
  const { contents, player, room } = props.controls;
  const { settings, switchFurniture } = contents;
  const furniture = followFurniture(props);
  const mannequin = () => readMannequin(furniture());
  const isOwner = followSource(room, isRoomOwner);
  const wearer = followSource(player, ({ details }) => details);
  const [isSaving, setSaving] = createSignal(false);
  const canStyle = () => isOwner() || props.canBuild;
  const shownFigure = () =>
    isSaving() ? (wearer()?.figure ?? '') : wearClothes(wearer()?.figure ?? '', mannequin().clothes);
  const wear = (): void => {
    switchFurniture(props.furnitureId);
    props.onClose();
  };
  const save = (): void => {
    settings.dressMannequin(props.furnitureId);
    setSaving(false);
  };
  return (
    <Panel title={text('mannequin.widget.title')} rules={MANNEQUIN_RULES} onClose={props.onClose}>
      <div class={styles['outfit']} data-styling={canStyle() && !isSaving() ? '' : undefined}>
        <OutfitPreview figure={shownFigure()} />
        <Switch>
          <Match when={isSaving()}>
            <SavingView name={mannequin().name} onSave={save} onBack={() => setSaving(false)} />
          </Match>
          <Match when={canStyle()}>
            <StylingView
              name={mannequin().name}
              onRename={(name) => settings.nameMannequin(props.furnitureId, name)}
              onRestyle={() => setSaving(true)}
              onWear={wear}
            />
          </Match>
          <Match when={!canStyle()}>
            <VisitView
              name={mannequin().name}
              canWear={mannequin().gender.toUpperCase() === wearer()?.gender.toUpperCase()}
              onWear={wear}
              onClose={props.onClose}
            />
          </Match>
        </Switch>
      </div>
    </Panel>
  );
};
