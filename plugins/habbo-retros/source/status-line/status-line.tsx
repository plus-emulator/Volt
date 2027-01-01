import styles from './status-line.module.css';

export interface Status {
  readonly tone: 'good' | 'bad' | 'busy';
  readonly text: string;
}

interface StatusLineProps {
  readonly status: Status;
}

export const StatusLine = (props: StatusLineProps) => (
  <output class={styles['status']} data-tone={props.status.tone}>
    {props.status.text}
  </output>
);
