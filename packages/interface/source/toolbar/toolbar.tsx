import { PushButton } from '../push-button/push-button.tsx';
import styles from './toolbar.module.css';

interface ToolbarProps {
  readonly isInventoryOpen: boolean;
  readonly onToggleInventory: () => void;
}

export const Toolbar = (props: ToolbarProps) => (
  <nav class={styles['toolbar']} aria-label="Hotel">
    <PushButton isPressed={props.isInventoryOpen} onPress={props.onToggleInventory}>
      Inventory
    </PushButton>
  </nav>
);
