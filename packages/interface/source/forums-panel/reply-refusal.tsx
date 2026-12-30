import type { Forum } from '@volt/world';
import { useWindowTexts } from '../window-texts.tsx';
import { describeRefusal } from './describe-audience.ts';

export const ReplyRefusal = (props: { readonly forum: Forum }) => {
  const readText = useWindowTexts();
  return (
    <p>
      {props.forum.canReply
        ? describeRefusal(readText, props.forum.rules.moderators, 'post_in_locked')
        : describeRefusal(readText, props.forum.rules.repliers, 'post_message')}
    </p>
  );
};
