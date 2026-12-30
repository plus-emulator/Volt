import type { TrackTask } from '@volt/world';
import styles from './track-tasks.module.css';

const PICTURE_NAME = /^[\w-]{1,64}$/;

const describePicture = (trackId: string, { actionType, id }: TrackTask): string => {
  const byAction = PICTURE_NAME.test(actionType) ? `var(--icon-track-task-${actionType})` : 'none';
  const ownName = `${trackId}_${id}`;
  return PICTURE_NAME.test(ownName) ? `var(--icon-track-task-${ownName}, ${byAction})` : byAction;
};

interface TaskPictureProps {
  readonly trackId: string;
  readonly task: TrackTask;
  readonly isLarge?: boolean;
}

export const TaskPicture = (props: TaskPictureProps) => (
  <span
    class={[styles['picture'], props.isLarge && styles['largePicture']]}
    style={{ '--picture': describePicture(props.trackId, props.task) }}
    aria-hidden="true"
  />
);
