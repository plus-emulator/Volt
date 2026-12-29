import type { Player } from '@volt/world';
import { Loading } from 'solid-js';
import { FigureImage } from '../figure-image/figure-image.tsx';
import { followSource } from '../follow-source.ts';
import type { HotelNewsControls } from '../hotel-news-controls.ts';
import type { RoomView } from '../room-view.ts';
import styles from './reception.module.css';

interface ReceptionProps {
  readonly player: Player;
  readonly loadFigureImage: RoomView['loadFigureImage'];
  readonly locateImage: HotelNewsControls['locateImage'];
}

export const Reception = (props: ReceptionProps) => {
  const figure = followSource(props.player, ({ details }) => details?.figure ?? '');
  const locate = (name: string): string => props.locateImage(`reception/${name}.png`);
  return (
    <div class={styles['reception']} style={{ '--sky': `url("${locate('sky')}")` }} aria-hidden="true">
      <img class={styles['right']} src={locate('right')} alt="" />
      <img class={styles['left']} src={locate('left')} alt="" />
      <img class={styles['logo']} src={locate('logo')} alt="" />
      <div class={styles['avatar']}>
        <Loading>
          <FigureImage avatar={{ kind: 'player', figure: figure() }} loadFigureImage={props.loadFigureImage} />
        </Loading>
      </div>
    </div>
  );
};
