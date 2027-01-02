import type { ChatVote, HelpDesk, HelpRequest } from '@volt/world';
import { type Accessor, createSignal } from 'solid-js';

export interface ChosenDuties {
  readonly canShowAround: boolean;
  readonly canAnswer: boolean;
  readonly canReviewChats: boolean;
}

interface HelpCommands {
  readonly changeDuty: (isOnDuty: boolean, duties: ChosenDuties) => void;
  readonly checkPendingCase: () => void;
  readonly closePendingCase: () => void;
  readonly ask: (request: HelpRequest) => void;
  readonly cancelRequest: () => void;
  readonly answerOffer: (isAccepted: boolean) => void;
  readonly say: (text: string) => void;
  readonly showTyping: (isTyping: boolean) => void;
  readonly visitAsker: () => void;
  readonly inviteAsker: () => void;
  readonly visitGuide: (roomId: number) => void;
  readonly end: () => void;
  readonly report: (text: string) => void;
  readonly rate: (isRecommended: boolean) => void;
  readonly close: () => void;
}

interface ChatReviewCommands {
  readonly answerOffer: (isAccepted: boolean) => void;
  readonly vote: (vote: ChatVote) => void;
  readonly leave: () => void;
}

export interface GuideWindows {
  readonly duties: Accessor<ChosenDuties>;
  readonly chooseDuties: (duties: ChosenDuties) => void;
  readonly draft: Accessor<HelpRequest | undefined>;
  readonly openDraft: (draft: HelpRequest) => void;
  readonly closeDraft: () => void;
}

export interface GuideControls {
  readonly helpDesk: HelpDesk;
  readonly commands: HelpCommands;
  readonly reviews: ChatReviewCommands;
  readonly windows: GuideWindows;
}

export const createGuideWindows = (): GuideWindows => {
  const [duties, chooseDuties] = createSignal<ChosenDuties>({
    canShowAround: false,
    canAnswer: true,
    canReviewChats: true,
  });
  const [draft, setDraft] = createSignal<HelpRequest>();
  return { duties, chooseDuties, draft, openDraft: setDraft, closeDraft: () => setDraft(undefined) };
};
