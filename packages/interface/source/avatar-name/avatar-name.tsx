import type { Avatar } from '@volt/world';
import styles from './avatar-name.module.css';
import { describeAvatarName } from './describe-avatar-name.ts';

interface AvatarNameProps {
  readonly avatar: Avatar;
}

export const AvatarName = (props: AvatarNameProps) => (
  <span class={[props.avatar.isBlocked && styles['blocked']]}>{describeAvatarName(props.avatar)}</span>
);
