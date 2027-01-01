import { ModalCard } from '../modal-card/modal-card.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import type { TextReader } from '../window-texts.tsx';
import type { IdentityProblem } from './identity-problem.ts';

interface IdentityProblemCardProps {
  readonly problem: IdentityProblem;
  readonly word: TextReader;
  readonly onClose: () => void;
}

export const IdentityProblemCard = (props: IdentityProblemCardProps) => (
  <ModalCard
    look="alert"
    title={props.word(props.problem.titleKey)}
    text={props.word(props.problem.textKey)}
    onClose={props.onClose}
  >
    {(close) => <PushButton onPress={close}>{props.word('generic.ok')}</PushButton>}
  </ModalCard>
);
