import type { ForumRefusal } from '@volt/world';
import type { TextReader } from '../window-texts.tsx';

type RefusedOperation = 'post_in_locked' | 'post_message' | 'post_thread';

export const describeRefusal = (
  readText: TextReader,
  refusal: ForumRefusal | undefined,
  operation: RefusedOperation,
): string =>
  refusal
    ? readText(`groupforum.view.error.${refusal}`, {
        operation: readText(`groupforum.view.error.operation_${operation}`),
      })
    : '';
