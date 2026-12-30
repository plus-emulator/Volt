import type { ReportSubject } from '@volt/world';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './subject-band.module.css';

const OTHER_SUBJECT_TITLES: Readonly<Record<Exclude<ReportSubject['kind'], 'player'>, string>> = {
  friend: 'Selected friend',
  room: 'Selected room',
  forum: 'Selected forum message by',
};

export const SubjectBand = (props: { readonly subject: ReportSubject }) => {
  const readText = useWindowTexts();
  return (
    <header class={styles['band']}>
      <b>
        {props.subject.kind === 'player'
          ? readText('help.cfh.selected_user.title')
          : OTHER_SUBJECT_TITLES[props.subject.kind]}
      </b>
      <strong class={styles['name']}>{props.subject.kind === 'room' ? 'This room' : props.subject.name}</strong>
    </header>
  );
};
