import type { Plugin } from '@volt/plugin-api';
import { createSeasonPass } from './season-pass.ts';
import { PassPanel } from './pass-panel/pass-panel.tsx';
import { SeasonBar } from './season-bar/season-bar.tsx';
import { countReady } from './tier-rules.ts';
import './pass-colors.css';

export const plugin: Plugin = {
  activate: (hotel) => {
    const title = hotel.text('title');
    const panel = hotel.addPanel({ id: 'pass', title, component: () => <PassPanel pass={pass} hotel={hotel} /> });
    const pass = createSeasonPass(hotel, panel.open);

    hotel.links.handle('open', panel.open);
    hotel.addToolbarButton({
      id: 'open',
      title,
      iconUrl: hotel.locateFile('icon.png'),
      count: () => {
        const news = pass.news();
        return news ? news.season.tiers.reduce((count, tier) => count + countReady(tier, news.progress), 0) : 0;
      },
      onPress: () => (panel.isOpen() ? panel.close() : panel.open()),
    });
    hotel.addPart('purse', {
      id: 'season',
      component: () => <SeasonBar pass={pass} hotel={hotel} onOpen={panel.open} />,
    });
    hotel.addChatCommand('claim', ([level, track]) => {
      pass.claim(Number(level), track?.toLowerCase() === 'gold' ? 'Gold' : 'Free');
    });
  },
};
