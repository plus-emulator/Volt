import { isRoomOwner, readMannequin, wearClothes } from '@volt/world';
import { Loading, Show } from 'solid-js';
import { FigureImage } from '../figure-image/figure-image.tsx';
import { followSource } from '../follow-source.ts';
import { followFurniture } from '../live-panels/follow-furniture.ts';
import type { LivePanelProps } from '../live-panels/live-panel-props.ts';
import { LookButton } from '../look-button/look-button.tsx';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { ClothesName } from './clothes-name.tsx';
import styles from './mannequin-panel.module.css';

const MANNEQUIN_RULES: WindowRules = { size: [388, 220], place: 'center', margins: [36, 3, 3] };

export const MannequinPanel = (props: LivePanelProps) => {
  loadPanelArt('mannequin');
  const { contents, player, room } = props.controls;
  const { settings, switchFurniture } = contents;
  const furniture = followFurniture(props);
  const mannequin = () => readMannequin(furniture());
  const isOwner = followSource(room, isRoomOwner);
  const wearer = followSource(player, ({ details }) => details);
  const canWear = () => mannequin().gender.toUpperCase() === wearer()?.gender.toUpperCase();
  const wear = (): void => {
    switchFurniture(props.furnitureId);
    props.onClose();
  };
  return (
    <Panel title="Mannequin" rules={MANNEQUIN_RULES} onClose={props.onClose}>
      <div class={styles['outfit']}>
        <span class={styles['mannequin']}>
          <Loading>
            <FigureImage
              avatar={{ kind: 'player', figure: wearClothes(wearer()?.figure ?? '', mannequin().clothes) }}
            />
          </Loading>
        </span>
        <div class={styles['name']}>
          <Show when={isOwner()} fallback={<strong>{mannequin().name}</strong>}>
            <ClothesName name={mannequin().name} onRename={(name) => settings.nameMannequin(props.furnitureId, name)} />
          </Show>
          <Show when={isOwner()}>
            <LookButton look="thick" onPress={() => settings.dressMannequin(props.furnitureId)}>
              Give it my clothes
            </LookButton>
          </Show>
          <Show
            when={canWear()}
            fallback={<p>These clothes do not fit your figure. They are made for the other gender.</p>}
          >
            <PushButton isMainAction onPress={wear}>
              Wear these clothes
            </PushButton>
          </Show>
        </div>
      </div>
    </Panel>
  );
};
