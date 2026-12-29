import type { PanelHandle, PluginApi } from '@volt/plugin-api';
import { type Accessor, createSignal, onCleanup } from 'solid-js';
import { askLink, type LinkAnswer } from './generated/messages.ts';
import { createVoteCheck, type VoteView } from './vote-check.ts';
import { listenToTab, startAttempt } from './vote-token.ts';

export interface VoteFlow {
  readonly view: Accessor<VoteView>;
  readonly goBack: () => void;
  readonly voteInPanel: () => Promise<void>;
  readonly voteInTab: () => Promise<void>;
  readonly hasTaken: (token: string) => boolean;
  readonly checkAgain: () => void;
}

const LINK_MILLISECONDS = 480_000;

const isSecureAddress = (url: string): boolean => URL.canParse(url) && new URL(url).protocol === 'https:';

const readLink = (answer: LinkAnswer | undefined): VoteView => {
  if (answer?.ok && isSecureAddress(answer.url)) return { kind: 'page', url: answer.url };
  return { kind: 'problem', code: answer?.error === 'not_configured' ? 'NotConfigured' : 'link_failed' };
};

export const createVoteFlow = (hotel: PluginApi, panel: PanelHandle): VoteFlow => {
  const [view, setView] = createSignal<VoteView>({ kind: 'offer' });
  const check = createVoteCheck(hotel, (shown) => setView(shown));
  let stopListening: (() => void) | undefined;
  onCleanup(() => stopListening?.());

  const hasTaken = (token: string): boolean => {
    if (view().kind === 'checking') return false;
    panel.open();
    check(token);
    return true;
  };

  const voteInPanel = async (): Promise<void> => {
    const page = readLink(await hotel.messages.ask(askLink()));
    setView(page);
    if (page.kind !== 'page') return;
    hotel.wait(LINK_MILLISECONDS, () => {
      if (view() === page && panel.isOpen()) void voteInPanel();
    });
  };

  const voteInTab = async (): Promise<void> => {
    const attempt = startAttempt();
    const tab = window.open('about:blank');
    setView(tab ? { kind: 'tab' } : { kind: 'problem', code: 'popup_blocked' });
    if (!tab) return;
    tab.opener = null;
    const page = readLink(await hotel.messages.ask(askLink()));
    if (page.kind !== 'page') {
      tab.close();
      setView(page);
      return;
    }
    stopListening?.();
    stopListening = listenToTab(attempt, hasTaken);
    tab.location.href = page.url;
  };

  return {
    view,
    goBack: () => setView({ kind: 'offer' }),
    voteInPanel,
    voteInTab,
    hasTaken,
    checkAgain: () => check(),
  };
};
