import { TransactionLog } from '../transaction-log/transaction-log.tsx';
import { ChestLocks } from './chest-locks.tsx';
import styles from './wired-menu-panel.module.css';
import type { WiredPageProps } from './wired-page-props.ts';

export const ChestsPage = (props: WiredPageProps) => (
  <div class={styles['page']}>
    <ChestLocks controls={props.controls.chests} />
    <h3 class={styles['heading']}>Transactions in this room</h3>
    <TransactionLog controls={props.controls.chests} />
  </div>
);
