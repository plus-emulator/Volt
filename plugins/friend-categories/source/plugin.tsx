import type { Friend, Plugin } from '@volt/plugin-api';
import { createSignal, Show } from 'solid-js';
import './category-colors.css';
import { CategoryPanel } from './category-panel/category-panel.tsx';
import { followTypingFriends } from './follow-typing-friends.ts';
import { TypingLine } from './typing-line/typing-line.tsx';

const PANEL_WIDTH = 300;

export const plugin: Plugin = {
  activate: (hotel) => {
    const [friend, setFriend] = createSignal<Friend>();
    const typingFriendIds = followTypingFriends(hotel);
    const panel = hotel.addPanel({
      id: 'categories',
      title: hotel.text('title'),
      width: PANEL_WIDTH,
      component: () => <Show when={friend()}>{(chosen) => <CategoryPanel friend={chosen()} hotel={hotel} />}</Show>,
    });

    hotel.addButton('friend', {
      id: 'category',
      title: hotel.text('category'),
      onPress: (chosen) => {
        setFriend(chosen);
        panel.open();
      },
    });

    hotel.addPart('conversation', {
      id: 'typing',
      component: (props) => (
        <TypingLine
          friend={props.friend}
          text={props.text}
          isFriendTyping={typingFriendIds().has(props.friend.id)}
          hotel={hotel}
        />
      ),
    });
  },
};
