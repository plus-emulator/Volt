import type { JsonObject } from './read-json.ts';

type SnowstormIcons = Readonly<Record<string, string>>;

export const SNOWSTORM_ICONS: SnowstormIcons = {
  'snowstorm-sky': 'quick_play_background',
  'snowstorm-teaser': 'quick_play_teaser',
  'snowstorm-club': 'hc_icon',
  'snowstorm-ranking': 'leaderboard_bg',
  'ranking-own': 'leaderboard_highlighter',
  'snowstorm-previous': 'scroll_left',
  'snowstorm-next': 'scroll_right',
  'snowstorm-scroll-up': 'scroll_up_normal',
  'snowstorm-scroll-down': 'scroll_down_normal',
  'snowstorm-scroll-up-hovered': 'scroll_up_hilite',
  'snowstorm-scroll-down-hovered': 'scroll_down_hilite',
  'snowstorm-scroll-up-pressed': 'scroll_up_click',
  'snowstorm-scroll-down-pressed': 'scroll_down_click',
  'snowstorm-tab-left': 'left_blue',
  'snowstorm-tab-left-chosen': 'left_black',
  'snowstorm-tab-right': 'right_blue',
  'snowstorm-tab-right-chosen': 'right_black',
  'lesson-dot': 'pagination_ball',
  'lesson-dot-shown': 'pagination_ball_hilite',
  'matches-10': 'btn_more_games_10',
  'matches-100': 'btn_more_games_100',
  'matches-300': 'btn_more_games_300',
  'matches-10-hover': 'btn_more_games_10_hi',
  'matches-100-hover': 'btn_more_games_100_hi',
  'matches-300-hover': 'btn_more_games_300_hi',
  'place-blue': 'blue_square',
  'place-red': 'red_square',
  'place-ready': 'green_square',
};

export const ARENA_ICONS: SnowstormIcons = {
  snowball: 'ui_ball',
  'snowball-rack': 'ui_ball_indicator_bg',
  'make-snowball': 'ui_make_balls_up',
  'make-snowball-pressed': 'ui_make_balls_down',
  'leave-match': 'ui_exit_up',
  'leave-match-pressed': 'ui_exit_down',
  'own-score': 'ui_me_bg',
  scoreboard: 'ui_timer_and_points',
  'snowstorm-logo': 'snowstorm_logo',
  'team-score-blue': 'blue_glove',
  'team-score-red': 'red_glove',
  'result-blue': 'blue_infobox',
  'result-red': 'red_infobox',
  'result-score-blue': 'blue_ball',
  'result-score-red': 'red_ball',
  ...Object.fromEntries(Array.from({ length: 6 }, (_icon, count) => [`energy-${count}`, `ui_me_health_${count}`])),
};

const listFrames = (name: string, count: number): readonly string[] =>
  Array.from({ length: count }, (_frame, position) => `${name}_${position + 1}`);

export const SNOWSTORM_LESSONS: Readonly<Record<string, readonly string[]>> = {
  walking: listFrames('move', 4),
  throwing: listFrames('throw_1', 4),
  aiming: listFrames('throw_2', 5),
  lobbing: listFrames('throw_3', 5),
  making: listFrames('balls', 5),
};

export const SNOW_WHEEL_FRAMES = listFrames('load', 8);

export const ARENA_FILMS: Readonly<Record<string, readonly string[]>> = {
  'own-score-gained': listFrames('ui_me_plus', 4),
  'own-score-hurt': listFrames('ui_me_minus', 4),
  'empty-rack': listFrames('ui_no_balls', 4),
  'rematch-glow': listFrames('rematch', 6),
};

export const COUNTDOWN_CELL_SIZE = 164;
export const COUNTDOWN_PLACES: readonly (readonly [left: number, top: number])[] = [
  [64, 64],
  [59, 58],
  [55, 53],
  [51, 46],
  [60, 39],
  [35, 31],
  [28, 23],
  [28, 23],
  [25, 25],
  [52, 39],
  [66, 43],
  [66, 45],
];

export const SCENERY_ICONS: SnowstormIcons = {
  'snow-sky': 'bg_sky',
  'snow-sunshine': 'bg_sunshine',
  'snow-mountains': 'bg_vista_1',
  'snow-hills': 'bg_vista_2',
  'snow-field': 'bg_vista_3',
  'star-empty': 'star_empty',
  'star-bronze': 'star_filled_bronze',
  'star-silver': 'star_filled_silver',
  'star-gold': 'star_filled_gold',
  'ask-friend-1': 'add_friend_icon_blue',
  'ask-friend-2': 'add_friend_icon_red',
  'ask-friend-hovered': 'add_friend_icon_green',
};

export const PREVIEWED_ARENAS = [8, 9, 10, 11, 12];

export const SNOWBALL_NAME = 'snst_snowball';
export const SNOWBALL_FRAMES = [
  'snowball_small_png',
  'snowball_splash_1',
  'snowball_splash_2',
  'snowball_splash_3',
  'snowball_small_shadow_png',
];
const SPLASH_FRAME_REPEAT = 2;

const showFrames = (...frameNumbers: readonly number[]): JsonObject => ({
  layers: {
    0: {
      loopCount: 1,
      frameRepeat: SPLASH_FRAME_REPEAT,
      frameSequences: { 0: { frames: Object.fromEntries(frameNumbers.map((id, position) => [position, { id }])) } },
    },
  },
});

const placeFrames = (...origins: readonly (readonly [x: number, y: number])[]): JsonObject =>
  Object.fromEntries(origins.map(([x, y], number) => [`${SNOWBALL_NAME}_32_a_0_${number}`, { x, y }]));

export const SNOWBALL_BUNDLE: JsonObject = {
  name: SNOWBALL_NAME,
  logicType: 'furniture_basic',
  visualizationType: 'furniture_animated',
  assets: placeFrames([3, 7], [8, 6], [8, 8], [11, 11], [3, 1]),
  logic: { model: { dimensions: { x: 1, y: 1, z: 0 }, directions: [0] } },
  visualizations: [
    {
      size: 32,
      angle: 45,
      layerCount: 1,
      directions: { 0: {} },
      animations: { 0: showFrames(0), 1: showFrames(1, 2, 3), 2: showFrames(4) },
    },
  ],
};
