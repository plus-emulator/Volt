import { type Avatar, BOT_SKILLS, type BotMenuChoice } from '@volt/world';
import { createMemo, For } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';
import { MenuCommand } from '../menu-frame/menu-command.tsx';
import type { WindowTexts } from '../window-text-provider.tsx';
import { useWindowTexts } from '../window-texts.tsx';

interface GuideCommandListProps {
  readonly bot: Avatar;
  readonly texts: WindowTexts;
  readonly controls: Pick<HotelControls, 'links' | 'newcomer'>;
}

const TOUR_LINK = 'help/tour';
const TEXT_KEY = /\$\{([^}]+)\}/g;

const splitChoice = (value: string): readonly [title: string, answer: string] => {
  const comma = value.indexOf(',');
  return comma < 0 ? [value, ''] : [value.slice(0, comma), value.slice(comma + 1)];
};

export const GuideCommandList = (props: GuideCommandListProps) => {
  const readText = useWindowTexts();
  const fillTitle = (title: string): string =>
    title.replaceAll(TEXT_KEY, (_place, key: string) => props.texts.get(key) ?? key);
  const describe = ({ skill, value }: BotMenuChoice) => {
    const { commands } = props.controls.newcomer;
    const [title, answer] = splitChoice(value);
    if (skill === BOT_SKILLS.proceed) {
      return {
        title: fillTitle(title) || readText('generic.proceed'),
        press: () => commands.proceed(props.bot.accountId, answer),
      };
    }
    if (skill === BOT_SKILLS.link) return { title: fillTitle(title), press: () => props.controls.links.follow(answer) };
    if (skill === BOT_SKILLS.search) {
      return {
        title: fillTitle(title),
        press: () => props.controls.links.follow(`navigator/search/${answer}`),
      };
    }
    if (skill !== BOT_SKILLS.tour) return undefined;
    return {
      title: readText('help.tour.popup.action.accept'),
      press: () => {
        props.controls.links.follow(TOUR_LINK);
        commands.leaveOnTour(props.bot.accountId);
      },
    };
  };
  const choices = createMemo(() => props.bot.botMenu.flatMap((choice) => describe(choice) ?? []));
  return <For each={choices()}>{({ press, title }) => <MenuCommand onPress={press}>{title}</MenuCommand>}</For>;
};
