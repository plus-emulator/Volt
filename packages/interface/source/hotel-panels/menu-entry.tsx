import type { Element as SolidElement } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { useFirstRoomTexts } from '../first-room-texts.ts';
import { IconChoice } from '../icon-choice/icon-choice.tsx';
import type { Landmark } from '../landmarks.ts';
import type { FirstRoomTextKey } from '../window-text-keys/first-room-text-keys.ts';

interface MenuEntryProps {
  readonly icon: Landmark;
  readonly titleKey: FirstRoomTextKey;
  readonly children?: SolidElement;
  readonly onPress: () => void;
}

export const MenuEntry = (props: MenuEntryProps) => {
  const readText = useFirstRoomTexts();
  return (
    <IconChoice
      icon={<ArtIcon name={props.icon} title="" />}
      landmark={props.icon}
      title={readText(props.titleKey)}
      onPress={() => props.onPress()}
    >
      {props.children}
    </IconChoice>
  );
};
