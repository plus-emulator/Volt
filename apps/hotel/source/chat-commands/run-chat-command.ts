import { canUseChooser, DONATE_TO_SELF, type Expression, isRoomOwner } from '@volt/world';
import { askToCollect } from './ask-to-collect.ts';
import { askToReload } from './ask-to-reload.ts';
import type { ControlSources } from '../controls/hotel-controls.ts';
import { classifyPlayers } from './classify-players.ts';
import { shakeRoom, swingRoom } from './play-room-prank.ts';
import { saveScreenshot } from './save-screenshot.ts';
import { showClientCard, showPluginCard } from './show-client-card.ts';

interface ChatCommand {
  readonly run: (sources: ControlSources, word: string, nextWord: string) => void;
  readonly canRun?: (sources: ControlSources) => boolean;
  readonly isAlsoSaid?: boolean;
}

const HIGHEST_SIGN = 17;

const express =
  (name: Expression['name'], signNumber?: number): ChatCommand['run'] =>
  ({ session }) =>
    session.avatar.express({ name, signNumber });

const isClubMember = ({ world }: ControlSources): boolean => world.player.isClubMember;

const readNumber = (word: string): number | undefined => (/^\d+$/.test(word) ? Number(word) : undefined);

const isStaff = ({ world }: ControlSources): boolean => world.player.permissions.has('moderation.tool');

const LAUGH: ChatCommand = { run: express('laugh'), canRun: isClubMember, isAlsoSaid: true };
const WAVE: ChatCommand = { run: express('wave') };
const FLOOR_EDITOR: ChatCommand = {
  run: ({ stage, world }) => {
    if (isRoomOwner(world.room)) stage.openPanel('floor');
  },
};
const openWiredMenu = (place = ''): ChatCommand => ({
  run: ({ stage }) => stage.links.follow(`wiredmenu/open${place}`),
});

const CLIENT_CARD: ChatCommand = { run: showClientCard };
const FRAME_RATE: ChatCommand = {
  run: ({ session }) =>
    session.announcements.add({
      kind: 'notice',
      text: 'Volt 2 draws only when something changes, so it has no frame rate to set.',
      imageUrl: undefined,
      onPress: undefined,
    }),
};

const COMMANDS: ReadonlyMap<string, ChatCommand> = new Map([
  [':d', LAUGH],
  [';d', LAUGH],
  ['o/', WAVE],
  ['_o/', WAVE],
  ['_b', { run: express('respect') }],
  [':kiss', { run: express('kiss'), canRun: isClubMember }],
  [':67', { run: express('sixSeven'), canRun: isClubMember }],
  [':jump', { run: ({ session }) => session.avatar.jump(), canRun: isClubMember }],
  [':idle', { run: ({ session }) => session.avatar.fallAsleep() }],
  [
    ':sign',
    {
      run: (sources, word) => {
        const signNumber = readNumber(word);
        if (signNumber !== undefined && signNumber <= HIGHEST_SIGN) express('sign', signNumber)(sources, word, '');
      },
    },
  ],
  [
    ':habbicon',
    {
      run: ({ session }, word) => {
        const habbiconId = readNumber(word);
        if (habbiconId) session.panelCommands.habbicons.use(habbiconId);
      },
    },
  ],
  [
    ':zoom',
    {
      run: ({ stage }, word) => {
        const level = readNumber(word);
        if (level !== undefined) stage.zoom.show(level);
      },
    },
  ],
  [':shake', { run: ({ stage }) => shakeRoom(stage.canvas.element) }],
  [':rotate', { run: ({ stage }) => swingRoom(stage.canvas.element) }],
  [
    ':screenshot',
    { run: ({ stage, world }) => void saveScreenshot(stage.canvas, `room-${world.room.visit.roomId}.png`) },
  ],
  [':furni', { run: ({ stage }) => stage.openPanel('furniture') }],
  [
    ':chooser',
    {
      run: ({ stage, world }) => {
        if (canUseChooser(world.room)) stage.openPanel('avatars');
      },
    },
  ],
  [':floor', FLOOR_EDITOR],
  [':bcfloor', FLOOR_EDITOR],
  [
    ':donate',
    {
      run: ({ stage }) => stage.links.follow('selfdonation/open'),
      canRun: ({ world }) => world.player.permissions.has(DONATE_TO_SELF),
    },
  ],
  [':wired', openWiredMenu()],
  [':wf', openWiredMenu()],
  [':var', openWiredMenu('/variable_overview')],
  [':variables', openWiredMenu('/variable_overview')],
  [':inspect', openWiredMenu('/inspection')],
  [':inspection', openWiredMenu('/inspection')],
  [
    ':playtest',
    {
      run: ({ session, world }) =>
        session.panelCommands.preferences.changeWired({ isWiredPlayTest: !world.preferences.wired.isWiredPlayTest }),
    },
  ],
  [
    ':settings',
    {
      run: ({ stage, world }) => {
        if (isRoomOwner(world.room)) stage.openPanel('room');
      },
    },
  ],
  [':pickall', { run: (sources) => askToCollect(sources, ':pickall') }],
  [':pickallbc', { run: (sources) => askToCollect(sources, ':pickallbc') }],
  [':ejectall', { run: (sources) => askToCollect(sources, ':ejectall') }],
  [':reload', { run: (sources) => askToReload(sources, false) }],
  [':rollback', { run: (sources) => askToReload(sources, true) }],
  [':client', CLIENT_CARD],
  [':volt', CLIENT_CARD],
  [':nitro', CLIENT_CARD],
  [':billsonnn', CLIENT_CARD],
  [':clientplugins', { run: showPluginCard, canRun: isStaff }],
  [':uc', { run: classifyPlayers, canRun: isStaff }],
  [
    ':visit',
    {
      run: ({ session }, word) => {
        if (word) session.panelCommands.staff.visitPlayer(word);
      },
    },
  ],
  [':fps', FRAME_RATE],
  [':togglefps', FRAME_RATE],
]);

const nameSelectedAvatar = (line: string, { stage }: ControlSources): string => {
  const selectedName = stage.selection.avatar()?.name;
  return selectedName ? line.replace(/^(:\S+) x(?= |$)/, (_match, command) => `${command} ${selectedName}`) : line;
};

export const runChatCommand = (typedLine: string, sources: ControlSources): string => {
  const line = nameSelectedAvatar(typedLine, sources);
  const [name = '', word = '', nextWord = ''] = line.split(/\s+/);
  const command = COMMANDS.get(name.toLowerCase());
  if (!command || command.canRun?.(sources) === false) return line;
  command.run(sources, word, nextWord);
  return command.isAlsoSaid ? line : '';
};
