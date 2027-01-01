import type { Contributions, Question } from '@volt/interface';

interface RoomQuestion extends Pick<Question, 'frame' | 'id' | 'text' | 'title'> {
  readonly onAccept: () => void;
}

export const askRoomQuestion = ({ questions }: Contributions, { onAccept, ...words }: RoomQuestion): void => {
  const close = questions.add({
    ...words,
    acceptTitle: { key: 'generic.ok' },
    declineTitle: { key: 'generic.cancel' },
    field: undefined,
    onAnswer: (answer) => {
      close();
      if (answer !== undefined) onAccept();
    },
  });
};
