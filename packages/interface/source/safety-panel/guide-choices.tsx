import { onSettled, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { useOriginalTexts } from '../original-texts.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { HelpChoice } from './help-choice.tsx';

export interface GuideChoicesProps {
  readonly controls: Pick<HotelControls, 'guides' | 'player'>;
  readonly onClose: () => void;
}

export const GuideChoices = (props: GuideChoicesProps) => {
  const readText = useWindowTexts();
  const readOriginal = useOriginalTexts();
  const { commands, windows } = props.controls.guides;
  const canAsk = followSource(props.controls.player, ({ canAskGuides }) => canAskGuides);
  const askForTour = (): void => {
    commands.ask({ kind: 'tour', text: readOriginal('guide.help.request.tour.description') });
    props.onClose();
  };
  const askQuestion = (): void => {
    windows.openDraft({ kind: 'question', text: '' });
    props.onClose();
  };
  onSettled(commands.checkPendingCase);
  return (
    <Show when={canAsk()}>
      <HelpChoice onPress={askForTour}>{readText('help.main2.tour.button')}</HelpChoice>
      <HelpChoice onPress={askQuestion}>{readText('help.main2.question.button')}</HelpChoice>
    </Show>
  );
};
