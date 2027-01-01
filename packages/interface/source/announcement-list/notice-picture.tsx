import type { TrackTask } from '@volt/world';
import { Loading, Match, Switch, useContext } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { BubblePreview } from '../bubble-preview/bubble-preview.tsx';
import { FigureImage } from '../figure-image/figure-image.tsx';
import { PainterProvider } from '../painters.ts';
import { loadPanelArt } from '../panel-art.ts';
import { TaskPicture } from '../progress-panel/task-picture.tsx';
import styles from './notice-picture.module.css';

export type NoticeArt =
  | 'notice-recycled'
  | 'notice-earnings'
  | 'notice-diamonds'
  | 'notice-daily-tasks'
  | 'notice-stamp'
  | 'notice-chest-succeeded'
  | 'notice-chest-rejected'
  | 'notice-chest-trade'
  | 'notice-chest-earnings'
  | 'notice-wired-info'
  | 'notice-wired-refused'
  | 'notice-track-free'
  | 'notice-track-premium';

export type NoticePictureContent =
  | { readonly isBlank: true }
  | { readonly art: NoticeArt }
  | { readonly petFigure: string }
  | { readonly bubbleStyle: number }
  | { readonly trackId: string; readonly task: TrackTask };

const TaskNoticePicture = (props: { readonly trackId: string; readonly task: TrackTask }) => {
  loadPanelArt('reward-track');
  return <TaskPicture trackId={props.trackId} task={props.task} />;
};

const PetNoticePicture = (props: { readonly figure: string }) => {
  const { loadCompanionHead } = useContext(PainterProvider);
  return (
    <span class={styles['pet']}>
      <Loading>
        <FigureImage avatar={{ kind: 'pet', figure: props.figure }} loadFigureImage={loadCompanionHead} />
      </Loading>
    </span>
  );
};

export const NoticePicture = (props: { readonly picture: NoticePictureContent }) => (
  <Switch>
    <Match when={'art' in props.picture && props.picture}>
      {(picture) => (
        <span class={styles['art']}>
          <ArtIcon name={picture().art} title="" />
        </span>
      )}
    </Match>
    <Match when={'petFigure' in props.picture && props.picture}>
      {(picture) => <PetNoticePicture figure={picture().petFigure} />}
    </Match>
    <Match when={'bubbleStyle' in props.picture && props.picture}>
      {(picture) => <BubblePreview bubbleStyle={picture().bubbleStyle} />}
    </Match>
    <Match when={'task' in props.picture && props.picture}>
      {(picture) => <TaskNoticePicture trackId={picture().trackId} task={picture().task} />}
    </Match>
  </Switch>
);
