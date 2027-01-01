import type { Element as SolidElement } from 'solid-js';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './avatar-menu.module.css';

interface MenuGroupProps {
  readonly children: SolidElement;
}

interface SubmenuButtonProps extends MenuGroupProps {
  readonly isBack?: boolean;
  readonly isDisabled?: boolean;
  readonly onPress: () => void;
}

export const SubmenuButton = (props: SubmenuButtonProps) => (
  <PushButton isDisabled={props.isDisabled} onPress={props.onPress}>
    {props.children}
    <i class={styles['arrow']} data-back={props.isBack ? '' : undefined} />
  </PushButton>
);

export const MenuCells = (props: MenuGroupProps) => <div class={styles['cells']}>{props.children}</div>;

export const ModerationCommands = (props: MenuGroupProps) => <div class={styles['moderation']}>{props.children}</div>;
