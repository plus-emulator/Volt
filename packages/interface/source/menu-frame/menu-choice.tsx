import { useContext } from 'solid-js';
import { CheckField } from '../check-field/check-field.tsx';
import { MenuClosing } from './menu-command.tsx';

interface MenuChoiceProps {
  readonly title: string;
  readonly isChecked: boolean;
  readonly onToggle: () => void;
}

export const MenuChoice = (props: MenuChoiceProps) => {
  const closeMenu = useContext(MenuClosing);
  return (
    <CheckField
      title={props.title}
      isChecked={props.isChecked}
      onChange={() => {
        props.onToggle();
        closeMenu();
      }}
    />
  );
};
