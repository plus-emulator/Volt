import { findFurnitureSource } from '@volt/world';
import { Match, Switch } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { BuildingControls, SelectedFurniture } from '../building-controls.ts';
import type { ContentsControls } from '../contents-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { WIRED_ICON_PATH } from './chest-facts.tsx';
import styles from './furniture-card.module.css';

interface FurnitureOriginProps {
  readonly furniture: SelectedFurniture;
  readonly onOpenProfile: (playerId: number) => void;
  readonly building: BuildingControls;
  readonly locateImage: ContentsControls['locateImage'];
}

const WAREHOUSE_ICON_PATH = 'catalogue/icon_193.png';

export const FurnitureOrigin = (props: FurnitureOriginProps) => {
  const readText = useWindowTexts();
  const source = () => findFurnitureSource(props.furniture.id);
  return (
    <Switch>
      <Match when={source() === 'warehouse'}>
        <button class={styles['owner']} type="button" onClick={() => props.building.openWarehouse()}>
          <img src={props.locateImage(WAREHOUSE_ICON_PATH)} alt="" />
          {readText('builder.catalog.title')}
        </button>
      </Match>
      <Match when={source() === 'wired'}>
        <p class={styles['owner']}>
          <img src={props.locateImage(WIRED_ICON_PATH)} alt="" />
          {readText('temp.catalog.title')}
        </p>
      </Match>
      <Match when={props.furniture.ownerName}>
        {(ownerName) => (
          <button
            class={styles['owner']}
            type="button"
            title={readText('infostand.profile.link.tooltip')}
            onClick={() => props.onOpenProfile(props.furniture.ownerId)}
          >
            <ArtIcon name="card-profile" title="" />
            {ownerName()}
          </button>
        )}
      </Match>
    </Switch>
  );
};
