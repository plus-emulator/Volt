import type { PluginApi } from '@volt/plugin-api';
import { type Accessor, createSignal } from 'solid-js';
import { type SeasonMessage, type StateMessage, seasonMessage, stateMessage } from './generated/messages.ts';

export interface PassNews {
  readonly season: SeasonMessage;
  readonly progress: StateMessage;
}

const describeGain = (text: PluginApi['text'], before: StateMessage, after: StateMessage): string | undefined => {
  if (after.goldPass && !before.goldPass) return text('gold.received');
  return after.level > before.level ? text('tier.reached', { level: after.level }) : undefined;
};

export const followPassNews = (
  { locateFile, messages, notices, text }: PluginApi,
  openPanel: () => void,
): Accessor<PassNews | undefined> => {
  const [season, setSeason] = createSignal<SeasonMessage>();
  const [progress, setProgress] = createSignal<StateMessage>();

  messages.listen(seasonMessage, (sent) => setSeason(sent));
  messages.listen(stateMessage, (sent) => {
    const before = progress();
    setProgress(sent);
    const gain = before?.seasonId === sent.seasonId && describeGain(text, before, sent);
    if (gain) notices.show(gain, locateFile('tier.png'), openPanel);
  });

  return () => {
    const [shownSeason, shownProgress] = [season(), progress()];
    return shownSeason && shownSeason.id === shownProgress?.seasonId
      ? { season: shownSeason, progress: shownProgress }
      : undefined;
  };
};
