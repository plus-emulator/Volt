import type { MemberRemoval } from '@volt/world';
import { ConfirmationCard } from '../confirmation-card/confirmation-card.tsx';

interface RemovalCardProps {
  readonly question: string;
  readonly confirmTitle: string;
  readonly removal: MemberRemoval;
  readonly onClose: () => void;
  readonly onConfirm: () => void;
}

export const RemovalCard = (props: RemovalCardProps) => (
  <ConfirmationCard
    question={props.question}
    consequence={`Furniture in the homeroom: ${props.removal.furnitureCount}.`}
    confirmTitle={props.confirmTitle}
    onConfirm={props.onConfirm}
    onClose={props.onClose}
  />
);
