import { Show } from 'solid-js';
import { MenuCommand } from '../avatar-menu/menu-command.tsx';
import { SubmenuButton } from '../avatar-menu/menu-group.tsx';
import { PLAIN_DANCE_NUMBER } from '../avatar-moves.ts';
import type { PeopleControls } from '../people-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';

interface DanceCommandProps {
  readonly avatar: PeopleControls['avatar'];
  readonly danceNumber: number;
  readonly hasEffect: boolean;
  readonly isClubMember: boolean;
  readonly onOpenDances: () => void;
}

export const DanceCommand = (props: DanceCommandProps) => {
  const readText = useWindowTexts();
  const isDancing = () => props.danceNumber > 0;
  return (
    <Show
      when={props.isClubMember}
      fallback={
        <MenuCommand
          isDisabled={props.hasEffect && !isDancing()}
          onPress={() => props.avatar.dance(isDancing() ? 0 : PLAIN_DANCE_NUMBER)}
        >
          {readText(isDancing() ? 'widget.memenu.dance.stop' : 'widget.memenu.dance')}
        </MenuCommand>
      }
    >
      <SubmenuButton isDisabled={props.hasEffect} onPress={props.onOpenDances}>
        {readText('widget.memenu.dance')}
      </SubmenuButton>
    </Show>
  );
};
