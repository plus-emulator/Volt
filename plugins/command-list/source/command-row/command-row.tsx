import type { CommandView } from '../generated/messages.ts';
import styles from './command-row.module.css';

interface CommandRowProps {
  readonly command: CommandView;
  readonly isShaded: boolean;
  readonly onPick: () => void;
}

export const CommandRow = (props: CommandRowProps) => (
  <button
    class={styles['row']}
    type="button"
    data-shaded={props.isShaded ? '' : undefined}
    onClick={() => props.onPick()}
  >
    <strong class={styles['name']}>:{props.command.name}</strong>
    <span class={styles['detail']}>{`${props.command.usage} - ${props.command.description}`.trim()}</span>
  </button>
);
