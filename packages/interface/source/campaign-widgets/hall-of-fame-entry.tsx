import type { HallOfFamePlayer } from '@volt/world';
import { Loading, Show, useContext } from 'solid-js';
import { HotelPicture } from '../hotel-picture/hotel-picture.tsx';
import { PainterProvider } from '../painters.ts';
import { TurnedFigureImage } from '../turned-figure-image/turned-figure-image.tsx';
import type { CampaignWidgetProps } from './campaign-widget-props.ts';
import styles from './hall-of-fame.module.css';

interface HallOfFameEntryProps extends CampaignWidgetProps {
  readonly goalCode: string;
  readonly competitionCode: string | undefined;
  readonly player: HallOfFamePlayer;
  readonly place: number;
  readonly isShown: boolean;
  readonly onPoint: (accountId: number | undefined) => void;
}

const PLACE_DROPS = [0, 10, 5, 0, 5, 10, 0, 10, 5, 10] as const;
const DIRECTIONS = [2, 4, 2, 2, 4, 2, 2, 2, 4, 2] as const;
const FACING_LEFT = 2;

const PlayerCard = (props: Omit<HallOfFameEntryProps, 'isShown' | 'onPoint'>) => {
  const readRank = (): string => {
    const key = `landing.view.competition.hof.${props.goalCode}.rankdesc`;
    return (props.place > 0 && props.texts.read(`${key}.other`)) || props.texts.read(`${key}.leader`);
  };
  return (
    <div class={styles['card']}>
      <strong class={styles['name']}>
        <HotelPicture url={props.controls.locateImage('reception/leaf.png')} />
        {props.player.name}
      </strong>
      <span class={styles['points']}>
        {props.texts.read('landing.view.competition.hof.points', { points: props.player.score })}
      </span>
      <p class={styles['rank']}>{readRank()}</p>
      <HotelPicture class={styles['tip']} url={props.controls.locateImage('reception/sakara.png')} />
    </div>
  );
};

export const HallOfFameEntry = (props: HallOfFameEntryProps) => {
  const { loadTurnedFigure } = useContext(PainterProvider);
  const { campaigns, profile } = props.controls;
  return (
    <li
      class={styles['place']}
      style={{ '--drop': PLACE_DROPS[props.place] ?? 0 }}
      data-is-shown={props.isShown ? '' : undefined}
      onPointerEnter={() => props.onPoint(props.player.accountId)}
      onPointerLeave={() => props.onPoint(undefined)}
    >
      <button
        class={styles['player']}
        type="button"
        aria-label={props.player.name}
        onFocus={() => props.onPoint(props.player.accountId)}
        onClick={() => profile.commands.open(props.player.accountId)}
      >
        <Loading>
          <TurnedFigureImage
            figure={props.player.figure}
            direction={DIRECTIONS[props.place] ?? FACING_LEFT}
            loadTurnedFigure={loadTurnedFigure}
          />
        </Loading>
      </button>
      <Show when={props.competitionCode}>
        {(code) => (
          <button
            class={styles['visit']}
            type="button"
            title="Visit room"
            aria-label={`Visit the room of ${props.player.name}`}
            onClick={() => campaigns.competitionCommands.visitRoomOf(code(), props.player.accountId)}
          />
        )}
      </Show>
      <Show when={props.isShown}>
        <PlayerCard {...props} />
      </Show>
    </li>
  );
};
