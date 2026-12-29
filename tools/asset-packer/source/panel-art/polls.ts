import type { PanelArt } from './panel-art.ts';

export const POLLS_ART: PanelArt = {
  fileName: 'polls.css',
  bundle: 'habbo-window-manager-com.hab',
  icons: [
    { name: 'poll-offer', sheet: 'poll_poll_prompt_frank' },
    { name: 'poll-question', sheet: 'poll_poll_prompt_question' },
    { name: 'poll-pen', sheet: 'common_small_pen' },
    { name: 'vote-yes', sheet: 'word_quiz_thum_up_big' },
    { name: 'vote-no', sheet: 'word_quiz_thum_down_big' },
    { name: 'vote-mark-yes', sheet: 'word_quiz_thum_up' },
    { name: 'vote-mark-no', sheet: 'word_quiz_thum_down' },
  ],
};
