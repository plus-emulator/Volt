import type { SkinIcon } from '../skin-parts.ts';
import type { PanelArt } from './panel-art.ts';

const VOTES = { acceptable: 'ok', bad: 'bad', 'very-bad': 'very_bad' };
const BUTTON_STATES = { '': '', '-hovered': '_over', '-pressed': '_down' };
const GATHERING_FRAMES = [1, 2, 3, 4];
const SEARCH_FRAMES = [1, 2];

const VOTE_ICONS: readonly SkinIcon[] = Object.entries(VOTES).flatMap(([vote, sheet]) => [
  { name: `guardian-vote-${vote}`, sheet: `help_chat_review_decision_${sheet}` },
  ...Object.entries(BUTTON_STATES).map(([state, suffix]) => ({
    name: `guardian-button-${vote}${state}`,
    sheet: `help_chat_review_vote_${sheet}${suffix}`,
  })),
]);

export const GUIDES_ART: PanelArt = {
  fileName: 'guides.css',
  bundle: 'habbo-window-manager-com.hab',
  icons: [
    { name: 'guide-asking', sheet: 'help_user_create' },
    { name: 'guide-waiting', sheet: 'help_user_pending' },
    { name: 'guide-rating', sheet: 'help_user_feedback' },
    { name: 'guide-badge', sheet: 'help_guide_icon' },
    { name: 'guide-request', sheet: 'help_guide_accept' },
    { name: 'guide-accept', sheet: 'help_accept_icon' },
    { name: 'guide-decline', sheet: 'help_decline_icon' },
    { name: 'guide-lost', sheet: 'help_error_state' },
    { name: 'guide-tour', sheet: 'help_frank_greeting' },
    { name: 'guide-question', sheet: 'help_illustrations_question' },
    { name: 'guide-tour-open', sheet: 'help_illustrations_tour' },
    { name: 'clock-cell', sheet: 'illumina_light_clock_background_png' },
    { name: 'guardian-suspect', sheet: 'help_chat_review_perpetrator' },
    { name: 'guardian-suspect-face', sheet: 'help_chat_review_avatar_perpetrator' },
    { name: 'guardian-witness-face', sheet: 'help_chat_review_avatar_anonymous' },
    { name: 'guardian-vote-refused', sheet: 'help_chat_review_decision_refused' },
    { name: 'guardian-vote-undecided', sheet: 'help_chat_review_decision_undecided' },
    ...GATHERING_FRAMES.map((frame) => ({
      name: `guardian-gathering-${frame}`,
      sheet: `help_chat_review_progress_big_${frame}`,
    })),
    ...SEARCH_FRAMES.flatMap((frame) => [
      { name: `guardian-vote-waiting-${frame}`, sheet: `help_chat_review_decision_waiting_${frame}` },
      { name: `guardian-vote-searching-${frame}`, sheet: `help_chat_review_decision_searching_${frame}` },
    ]),
    ...VOTE_ICONS,
  ],
  parts: [
    { name: 'guide-light', sheet: 'illumina_light_border_light_png', region: [0, 0, 9, 19], slices: [4, 4, 11, 4] },
  ],
};
