import type { NestProblem } from '@volt/world';
import { PlainAlert } from '../plain-alert/plain-alert.tsx';
import { useWindowTexts } from '../window-texts.tsx';

interface NestAlertProps {
  readonly problem: NestProblem | 'nameless';
  readonly onClose: () => void;
}

const PROBLEM_WORDS = {
  nest: ['breedpets.confirmation.alert.nonest.head', 'breedpets.confirmation.alert.nonest.desc'],
  parents: ['breedpets.confirmation.alert.petsmissing.head', 'breedpets.confirmation.alert.petsmissing.desc'],
  name: ['breedpets.confirmation.alert.name.invalid.head', 'breedpets.confirmation.alert.name.invalid.desc'],
  nameless: ['breedpets.confirmation.alert.name.required.head', 'breedpets.confirmation.alert.name.required.desc'],
} as const;

export const NestAlert = (props: NestAlertProps) => {
  const readText = useWindowTexts();
  return (
    <PlainAlert
      title={readText('breedpets.confirmation.alert.title')}
      text={PROBLEM_WORDS[props.problem].map((key) => readText(key)).join('\n')}
      onClose={props.onClose}
    />
  );
};
