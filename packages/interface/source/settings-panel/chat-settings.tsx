import type { BubbleWidth, ChatSpeed } from '@volt/world';
import { CheckField } from '../check-field/check-field.tsx';
import { followSource } from '../follow-source.ts';
import type { PreferenceControls } from '../preference-controls.ts';
import { SelectField, type SelectOption } from '../select-field/select-field.tsx';

interface ChatSettingsProps {
  readonly controls: PreferenceControls;
}

const TEXT_SIZE_OPTIONS: readonly SelectOption<number>[] = [
  { value: 0, title: 'Normal' },
  { value: 1, title: 'Medium' },
  { value: 2, title: 'Large' },
  { value: 3, title: 'Extra large' },
  { value: 4, title: 'Huge' },
];
const BUBBLE_WIDTH_OPTIONS: readonly SelectOption<BubbleWidth>[] = [
  { value: 'wide', title: 'Wide' },
  { value: 'normal', title: 'Normal' },
  { value: 'thin', title: 'Thin' },
];
const SPEED_OPTIONS: readonly SelectOption<ChatSpeed>[] = [
  { value: 'fast', title: 'Fast' },
  { value: 'normal', title: 'Normal' },
  { value: 'slow', title: 'Slow' },
];

export const ChatSettings = (props: ChatSettingsProps) => {
  const { changeChatDisplay, chooseTextSize, hideWhispersFromWired, preferences } = props.controls;
  const display = followSource(preferences, (source) => source.chatDisplay);
  const isHiddenFromWired = followSource(preferences, ({ wired }) => wired.isWiredWhisperDisabled);
  return (
    <>
      <SelectField
        title="Chat text size"
        options={TEXT_SIZE_OPTIONS}
        value={display().textSize}
        onChange={chooseTextSize}
      />
      <SelectField
        title="Chat bubble width"
        options={BUBBLE_WIDTH_OPTIONS}
        value={display().bubbleWidth}
        onChange={(bubbleWidth) => changeChatDisplay({ bubbleWidth })}
      />
      <SelectField
        title="Chat speed"
        options={SPEED_OPTIONS}
        value={display().speed}
        onChange={(speed) => changeChatDisplay({ speed })}
      />
      <CheckField
        title="Show chat line by line"
        isChecked={display().isLineByLine}
        onChange={(isLineByLine) => changeChatDisplay({ isLineByLine })}
      />
      <CheckField
        title="Hide my whispers from Wired"
        isChecked={isHiddenFromWired()}
        onChange={hideWhispersFromWired}
      />
    </>
  );
};
