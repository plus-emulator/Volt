import type { PluginApi } from '@volt/plugin-api';
import { type Accessor, createEffect } from 'solid-js';
import type { StateMessage } from './generated/messages.ts';

export const addVoteButton = (
  hotel: PluginApi,
  state: Accessor<StateMessage | undefined>,
  onPress: () => void,
): void => {
  const isShown = () => {
    const shown = state();
    return shown?.toolbar && (shown.canVote || shown.collect);
  };
  createEffect(isShown, (hasReason) =>
    hasReason
      ? hotel.addToolbarButton({
          id: 'vote',
          title: hotel.text('vote'),
          iconUrl: hotel.locateFile('icon.png'),
          count: () => 1,
          onPress,
        })
      : undefined,
  );
};
