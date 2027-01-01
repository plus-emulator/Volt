import type { Avatar } from '@volt/world';
import { Loading, Show } from 'solid-js';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './avatar-name.module.css';

interface AvatarNameProps {
  readonly avatar: Avatar;
}

export const AvatarName = (props: AvatarNameProps) => {
  const readText = useWindowTexts();
  return (
    <Show when={props.avatar.isBlocked} fallback={<span>{props.avatar.name}</span>}>
      <Loading>
        <span class={styles['blocked']}>{readText('infostand.blocked_user')}</span>
      </Loading>
    </Show>
  );
};
