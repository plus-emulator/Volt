import { LookButton } from '../look-button/look-button.tsx';

interface HelpChoiceProps {
  readonly children: string;
  readonly onPress: () => void;
}

export const HelpChoice = (props: HelpChoiceProps) => (
  <LookButton look="thick" isMainAction onPress={props.onPress}>
    {props.children}
  </LookButton>
);
