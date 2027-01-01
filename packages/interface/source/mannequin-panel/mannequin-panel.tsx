import { isRoomOwner, readMannequin } from '@volt/world';
import { createSignal, Loading, Match, Switch } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { followFurniture } from '../follow-furniture.ts';
import type { FurniturePanelProps } from '../furniture-panel-props.ts';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './mannequin-panel.module.css';
import { OutfitPreview, SavingView, StylingView } from './mannequin-views.tsx';
import { PeerView, WearRefusal } from './peer-view.tsx';
import { createWearing } from './wearing.ts';

const MANNEQUIN_RULES: WindowRules = { size: [388, 220], place: 'center', margins: [36, 3, 3] };

export const MannequinPanel = (props: FurniturePanelProps<'contents' | 'figure' | 'links' | 'player' | 'room'>) => {
  loadPanelArt('mannequin');
  const text = useWindowTexts();
  const { contents, player, room } = props.controls;
  const furniture = followFurniture(props);
  const mannequin = () => readMannequin(furniture());
  const isOwner = followSource(room, isRoomOwner);
  const wearer = followSource(player, ({ details }) => details);
  const wearing = createWearing(props, mannequin);
  const [isSaving, setSaving] = createSignal(false);
  const canStyle = () => isOwner() || props.canBuild;
  const { canWear, isClubWear } = wearing.choice.checks;
  const isStyling = () => canStyle() && !isSaving() && !wearing.isRefused();
  const save = (): void => {
    contents.settings.dressMannequin(props.furnitureId);
    props.onClose();
  };
  return (
    <Panel title={text('mannequin.widget.title')} rules={MANNEQUIN_RULES} onClose={props.onClose}>
      <div class={styles['outfit']} data-styling={isStyling() ? '' : undefined}>
        <OutfitPreview
          clothes={mannequin().clothes}
          ownFigure={wearer()?.figure ?? ''}
          isSaving={isSaving()}
          isOnModel={isStyling() || !canWear()}
          isClubWear={isClubWear}
        />
        <Loading>
          <Switch fallback={<PeerView {...wearing.choice} />}>
            <Match when={wearing.isRefused()}>
              <WearRefusal {...wearing.choice} />
            </Match>
            <Match when={isSaving()}>
              <SavingView name={mannequin().name} onSave={save} onBack={() => setSaving(false)} />
            </Match>
            <Match when={canStyle()}>
              <StylingView
                name={mannequin().name}
                onRename={(name) => contents.settings.nameMannequin(props.furnitureId, name)}
                onRestyle={() => setSaving(true)}
                onWear={wearing.ask}
              />
            </Match>
          </Switch>
        </Loading>
      </div>
    </Panel>
  );
};
