import { onSettled, Show, untrack } from 'solid-js';
import type { CampaignControls } from '../campaign-controls.ts';
import type { CampaignTexts } from '../campaign-texts.ts';
import { followSource } from '../follow-source.ts';
import type { LinkControls } from '../link-controls.ts';
import { LookButton } from '../look-button/look-button.tsx';

interface EnterRoomButtonProps {
  readonly text: string;
  readonly enteredText: string;
  readonly competitionCode: string;
  readonly controls: Pick<CampaignControls, 'competition' | 'competitionCommands'>;
  readonly links: LinkControls;
  readonly texts: CampaignTexts;
}

export const EnterRoomButton = (props: EnterRoomButtonProps) => {
  const { competition, competitionCommands } = props.controls;
  const enteredRoomId = followSource(competition, (source) => source.enteredRoomId);
  onSettled(() => competitionCommands.requestEntry(untrack(() => props.competitionCode)));
  return (
    <Show
      when={enteredRoomId()}
      fallback={
        <LookButton look="thick" onPress={competitionCommands.visitRoomToEnter}>
          {props.texts.readOwn(props.text)}
        </LookButton>
      }
    >
      {(roomId) => (
        <LookButton look="thick" onPress={() => props.links.follow(`navigator/goto/${roomId()}`)}>
          {props.texts.readOwn(props.enteredText)}
        </LookButton>
      )}
    </Show>
  );
};
