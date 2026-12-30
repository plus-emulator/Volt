import type { Avatar } from '@volt/world';
import { Show } from 'solid-js';
import styles from './avatar-card.module.css';
import { MottoField } from './motto-field.tsx';

interface AvatarMottoProps {
  readonly avatar: Avatar;
  readonly isOwnAvatar: boolean;
  readonly onChange: (motto: string) => void;
}

export const AvatarMotto = (props: AvatarMottoProps) => (
  <div>
    <Show when={props.isOwnAvatar} fallback={<p class={styles['motto']}>{props.avatar.motto}</p>}>
      <MottoField motto={props.avatar.motto} onChange={props.onChange} />
    </Show>
  </div>
);
