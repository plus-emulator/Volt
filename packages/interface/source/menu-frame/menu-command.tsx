import { type ComponentProps, createContext, useContext } from 'solid-js';
import { PushButton } from '../push-button/push-button.tsx';

export const MenuClosing = createContext<() => void>(() => undefined);

export const MenuCommand = (props: ComponentProps<typeof PushButton>) => {
  const closeMenu = useContext(MenuClosing);
  return (
    <PushButton
      {...props}
      onPress={() => {
        props.onPress();
        closeMenu();
      }}
    />
  );
};
