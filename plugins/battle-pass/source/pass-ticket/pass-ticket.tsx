import type { PassTrack } from '../generated/messages.ts';
import styles from './pass-ticket.module.css';

interface PassTicketProps {
  readonly track: PassTrack;
  readonly width: number;
}

const WIDTH = 64;
const HEIGHT = 36;
const PAPER = 'M2 2H62V12H60V14H58V22H60V24H62V';

export const PassTicket = (props: PassTicketProps) => (
  <svg
    class={styles['ticket']}
    data-track={props.track}
    width={props.width}
    height={(props.width * HEIGHT) / WIDTH}
    viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
    aria-hidden="true"
  >
    <g shape-rendering="crispEdges">
      <path fill="#181611" d="M2 0H62V2H64V14H62V16H60V20H62V22H64V34H62V36H2V34H0V22H2V20H4V16H2V14H0V2H2Z" />
      <path fill="var(--ink)" d={`${PAPER}32H60V34H4V32H2V24H4V22H6V14H4V12H2Z`} />
      <path fill="var(--dark)" d={`${PAPER}30H60V32H4V30H2V24H4V22H6V14H4V12H2Z`} />
      <path fill="var(--base)" d={`${PAPER}28H60V30H4V28H2V24H4V22H6V14H4V12H2Z`} />
      <path fill="var(--light)" d="M2 2H62V4H4V12H2ZM2 24H4V28H2ZM4 12H6V14H4ZM6 14H8V22H6ZM4 22H6V24H4Z" />
      <path fill="#fff" opacity=".28" d="M4 4H60V12H58V16H8V12H4Z" />
      <path fill="var(--dark)" d="M60 4H62V12H60ZM58 12H60V14H58ZM56 14H58V22H56ZM58 22H60V24H58ZM60 24H62V28H60Z" />
      <path stroke="var(--light)" stroke-width="2" stroke-dasharray="4 2" d="M13 5V29M55 5V29" />
      <path stroke="var(--ink)" stroke-width="2" stroke-dasharray="4 2" d="M11 4V28M53 4V28" />
    </g>
    <path
      fill="var(--light)"
      stroke="#221c13"
      stroke-width="2.4"
      stroke-linejoin="round"
      d="M32 5L35.7 12.5L44 13.7L38 19.6L39.4 28L32 24L24.6 28L26 19.6L20 13.7L28.3 12.5Z"
    />
    <path fill="#fff" d="M32 8L34.7 13.7L41 14.6L32 17L26.3 25.3L27.4 19L23 14.6L29.3 13.7Z" />
  </svg>
);
