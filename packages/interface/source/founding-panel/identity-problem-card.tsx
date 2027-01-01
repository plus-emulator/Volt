import { ModalCard } from '../modal-card/modal-card.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import type { IdentityProblem } from './identity-problem.ts';

interface IdentityProblemCardProps {
  readonly problem: IdentityProblem;
  readonly onClose: () => void;
}

export const IdentityProblemCard = (props: IdentityProblemCardProps) => {
  const readText = useWindowTexts();
  return (
    <ModalCard
      look="alert"
      title={readText(props.problem.titleKey)}
      text={readText(props.problem.textKey)}
      onClose={props.onClose}
    >
      {(close) => <PushButton onPress={close}>{readText('generic.ok')}</PushButton>}
    </ModalCard>
  );
};
