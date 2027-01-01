import type { Plugin } from '@volt/plugin-api';
import { createSignal } from 'solid-js';
import { addSetupPanel } from './add-setup-panel.tsx';
import { addVoteButton } from './add-vote-button.ts';
import { openMessage, tellSnooze } from './generated/messages.ts';
import './vote-colors.css';
import { createVoteFlow } from './vote-flow.ts';
import { VotePanel } from './vote-panel/vote-panel.tsx';
import { followVoteState } from './vote-state.ts';

export const plugin: Plugin = {
  activate: (hotel) => {
    const { messages, text, wait } = hotel;
    const [isSnoozed, setIsSnoozed] = createSignal(false);
    const [isPreview, setIsPreview] = createSignal(false);

    const panel = hotel.addPanel({
      id: 'vote',
      title: () => text('title', { hotel: state()?.hotelName || text('hotel') }),
      component: () => (
        <VotePanel
          state={state()}
          flow={flow}
          isPreview={isPreview()}
          hotel={hotel}
          onClose={panel.close}
          onSnooze={snooze}
        />
      ),
    });
    const flow = createVoteFlow(hotel, panel);

    const openVote = (isShownAsPreview: boolean): void => {
      setIsPreview(isShownAsPreview);
      const { kind } = flow.view();
      if (kind !== 'checking' && !(kind === 'page' && panel.isOpen())) flow.goBack();
      panel.open();
    };
    const snooze = (): void => {
      setIsSnoozed(true);
      messages.send(tellSnooze());
      panel.close();
    };

    const state = followVoteState(hotel, (seconds) =>
      wait(seconds * 1000, () => {
        if (state()?.canVote && !isSnoozed() && !panel.isOpen()) openVote(false);
      }),
    );
    addVoteButton(
      hotel,
      () => (isSnoozed() ? undefined : state()),
      () => openVote(false),
    );
    const setupPanel = addSetupPanel(hotel, flow.hasTaken, () => openVote(true));
    messages.listen(openMessage, ({ view }) => {
      if (view === 'Setup') setupPanel.open();
      else openVote(false);
    });
  },
};
