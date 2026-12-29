import type { ReportSubject } from '@volt/world';
import styles from './subject-band.module.css';

const SUBJECT_TITLES: Readonly<Record<ReportSubject['kind'], string>> = {
  player: 'Selected user',
  friend: 'Selected friend',
  room: 'Selected room',
  forum: 'Selected forum message by',
};

export const SubjectBand = (props: { readonly subject: ReportSubject }) => (
  <header class={styles['band']}>
    <b>{SUBJECT_TITLES[props.subject.kind]}</b>
    <strong class={styles['name']}>{props.subject.kind === 'room' ? 'This room' : props.subject.name}</strong>
  </header>
);
