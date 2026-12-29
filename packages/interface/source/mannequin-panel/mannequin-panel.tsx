import { isRoomOwner, readMannequin, wearClothes } from '@volt/world';
import { Loading, Show } from 'solid-js';
import { FigureImage } from '../figure-image/figure-image.tsx';
import { followSource } from '../follow-source.ts';
import { followFurniture } from '../live-panels/follow-furniture.ts';
import type { LivePanelProps } from '../live-panels/live-panel-props.ts';
import { Panel } from '../panel/panel.tsx';
import { PanelBody } from '../panel-body/panel-body.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { ClothesName } from './clothes-name.tsx';
import styles from './mannequin-panel.module.css';

export const MannequinPanel = (props: LivePanelProps) => {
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
    <Panel title="Mannequin" onClose={props.onClose}>
      <PanelBody>
        <div class={styles['outfit']}>
          <span class={styles['mannequin']}>
            <Loading>
              <FigureImage
                avatar={{ kind: 'player', figure: wearClothes(wearer()?.figure ?? '', mannequin().clothes) }}
                loadFigureImage={props.controls.view.loadFigureImage}
              />
            </Loading>
          </span>
          <div class={styles['name']}>
            <Show when={isOwner()} fallback={<strong>{mannequin().name}</strong>}>
              <ClothesName
                name={mannequin().name}
                onRename={(name) => settings.nameMannequin(props.furnitureId, name)}
              />
            </Show>
            <Show when={isOwner()}>
              <PushButton onPress={() => settings.dressMannequin(props.furnitureId)}>Give it my clothes</PushButton>
            </Show>
            <PushButton isMainAction isDisabled={!canWear()} onPress={wear}>
              Wear these clothes
            </PushButton>
          </div>
        </div>
        <Show when={!canWear()}>
          <p>These clothes do not fit your figure. They are made for the other gender.</p>
        </Show>
      </PanelBody>
    </Panel>
  );
};
