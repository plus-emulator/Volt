import type { Forum, ForumListName } from '@volt/world';
import { Show } from 'solid-js';
import { useWindowTexts } from '../window-texts.tsx';
import { ForumBanner } from './forum-banner.tsx';
import { FORUM_LIST_NUMBERS } from './forum-list-numbers.ts';
import { SettingsButton } from './settings-button.tsx';

interface ForumHeadingProps {
  readonly forum: Forum | undefined;
  readonly list: ForumListName;
  readonly onOpenGroup: (groupId: number) => void;
  readonly onChangeRules: () => void;
}

export const ForumHeading = (props: ForumHeadingProps) => {
  const readText = useWindowTexts();
  const listNumber = () => FORUM_LIST_NUMBERS[props.list];
  return (
    <ForumBanner
      forum={props.forum}
      list={props.list}
      title={props.forum?.name ?? readText(`groupforum.view.forums_header.${listNumber()}`)}
      text={props.forum?.description ?? readText(`groupforum.view.forums_description.${listNumber()}`)}
      onOpen={props.onOpenGroup}
    >
      <Show when={props.forum?.canChangeRules}>
        <SettingsButton onPress={() => props.onChangeRules()} />
      </Show>
    </ForumBanner>
  );
};
