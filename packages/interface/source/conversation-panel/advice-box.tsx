import type { Element as SolidElement } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import styles from './advice-box.module.css';

interface AdviceBoxProps {
  readonly children: SolidElement;
  readonly isInvitation?: boolean;
}

export const AdviceBox = (props: AdviceBoxProps) => (
  <div class={[styles['advice'], props.isInvitation && styles['invitation']]}>
    <ArtIcon name={props.isInvitation ? 'conversation-invitation' : 'conversation-caution'} title="" />
    <p>{props.children}</p>
  </div>
);
