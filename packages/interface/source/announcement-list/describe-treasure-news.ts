import type { TreasureHuntNews } from '@volt/world';
import type { CampaignControls } from '../campaign-controls.ts';

interface TreasureDescription {
  readonly message: string;
  readonly figure?: string;
}

type NewsValues = Readonly<Record<string, string | number>>;

const TEXT_PARTS = { advanced: 'progress', finished: 'won', refused: 'level_fail', won: 'winner' } as const;

const readValues = (news: TreasureHuntNews): NewsValues => {
  if (news.kind === 'advanced') return { current: news.foundCount, total: news.treasureCount };
  if (news.kind === 'refused') return { level: news.requiredLevel, level_paying: news.requiredMemberLevel };
  return news.kind === 'won' ? { user_name: news.playerName } : {};
};

export const describeTreasureNews = async (
  news: TreasureHuntNews,
  { loadTexts }: Pick<CampaignControls, 'loadTexts'>,
): Promise<TreasureDescription> => {
  const { read } = await loadTexts();
  const huntName = read(`treasure_hunt.${news.huntName}.name`) || news.huntName;
  const text = read(`treasure_hunt.${TEXT_PARTS[news.kind]}.desc`, { ...readValues(news), hunt_name: huntName });
  return {
    message: `${read('treasure_hunt.title')}\n${text}`,
    ...(news.kind === 'won' && { figure: news.figure }),
  };
};
