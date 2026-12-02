# Interface parts

A plugin draws its windows with the public interface parts. Import them from `volt-plugin-sdk`. They are thin covers over the parts that Volt uses itself, so a plugin window looks like a window of Volt and follows the theme of the player without extra work. Each one has a public part name (`data-volt-part`), so theme CSS can select it.

Every text you give to a part is plain text, never HTML. A part catches the errors of the handlers you give it, such as `onClick`, and counts them as errors of the plugin.

## Layout

| Part | Props | What it draws |
|---|---|---|
| `Window` | `title`, `width?`, `height?` | The frame of a Volt window with a title and a close button. Use it as the outer part of every window. |
| `Flex` | `column?`, `gap?` (0 to 3), `center?`, `wrap?` | A row, or a column. |
| `Column` | `gap?`, `center?`, `wrap?` | A column. |
| `Grid` | `columns?`, `gap?` | A grid with columns of equal width. |
| `ScrollArea` | `height?`, `maxHeight?` | An area with the scroll bar of Volt. |
| `Tabs` | `tabs` (`id`, `label`, `count?`), `active`, `onChange` | Tabs. `count` shows a number on a tab. |
| `FormGroup` | `label?` | A group of fields with a label above them. |

## Text and controls

| Part | Props | What it draws |
|---|---|---|
| `Text` | `bold?`, `small?`, `center?`, `variant?` (`normal`, `gray`, `danger`, `success`) | Text. |
| `Button` | `onClick?`, `disabled?`, `variant?` (`primary`, `secondary`, `danger`) | A button. |
| `Input` | `value`, `onChange`, `placeholder?`, `maxLength?`, `type?`, `disabled?` | A text field. |
| `Checkbox` | `checked`, `onChange`, `label?`, `disabled?` | A check box. |
| `Dropdown` | `options` (`value`, `label`), `value`, `onChange`, `disabled?` | A drop-down list. |
| `Slider` | `value`, `onChange`, `min?`, `max?`, `step?`, `disabled?` | A slider. |
| `ProgressBar` | `value`, `max?`, `text?` | A progress bar. |
| `LoadingSpinner` | | A small loading sign. |
| `ThemePicker` | | The themes that the hotel offers and the pick of the player, as in the settings of Volt. Nothing when the hotel offers no choice. |

## Pictures

| Part | Props | What it draws |
|---|---|---|
| `AvatarImage` | `figure`, `gender?`, `direction?`, `headOnly?`, `scale?` | An avatar. |
| `FurniImage` | `typeId`, `kind?` (`floor`, `wall`), `direction?` | A furni, by the type id of the furni data. |
| `BadgeImage` | `code`, `isGroup?`, `grayscale?`, `scale?` | A badge or a group badge. |
| `PetImage` | `typeId`, `paletteId?`, `color?`, `direction?`, `headOnly?` | A pet. |
| `CurrencyIcon` | `type`, `big?` | The icon of a currency. -1 is credits. |

## Wired form parts

Only for an editor of a Wired box (see [Extension points](extension-points.md#wired-editors-voltwired)). They look like the parts of the Wired editors of the hotel.

| Part | Props |
|---|---|
| `WiredSection` | `title?` |
| `WiredNumberField` | `label`, `value`, `min`, `max`, `onChange` |
| `WiredCheckField` | `label`, `checked`, `onChange` |
| `WiredChoiceField` | `label`, `options`, `value` (the index), `onChange` |
| `WiredTeamField` | `label`, `value` (1 red, 2 green, 3 blue, 4 yellow), `onChange` |
| `WiredTextField` | `label`, `value`, `maxLength?`, `onChange` |

## Only for themes

| Part | Props | What it does |
|---|---|---|
| `Place` | `name`, `id?`, `className?`, `style?` | Marks where Volt draws the part for a named place, such as `toolbar.chat-field`. In a plugin window it is a plain element. |
| `VoltPart` | `id` and the props of that part | Draws a part of Volt, or the part that the theme put in its place. In a plugin window it draws nothing. |

## A sample

The rewards of the battle pass example, with pictures and names from the game data:

<!-- sample: examples/plugins/battlepass/src/RewardItem.tsx -->
```tsx
import { BadgeImage, CurrencyIcon, Flex, FurniImage, Text } from 'volt-plugin-sdk';
import type { VoltPluginApi } from 'volt-plugin-sdk';
import { CURRENCY_TYPES, type Reward } from './pass';

/** The picture and the name of a reward, from the game data of the hotel. */
export const RewardItem = ({ volt, reward }: { volt: VoltPluginApi; reward: Reward }) => {
    const currency = CURRENCY_TYPES[reward.kind];

    if (currency !== undefined)
        return (
            <Flex gap={1} center>
                <CurrencyIcon type={currency} />
                <Text small>{volt.text('battlepass.reward.currency', { amount: reward.amount, name: volt.gameData.currency(currency).name })}</Text>
            </Flex>
        );

    if (reward.kind === 'Badge') {
        const badge = volt.gameData.badge(reward.badge);

        return (
            <Flex gap={1} center>
                <div className="battlepass-reward-picture">
                    <BadgeImage code={reward.badge} />
                </div>
                <Text small>{volt.text('battlepass.reward.badge', { name: badge.name || reward.badge })}</Text>
            </Flex>
        );
    }

    const kind = reward.wallFurni ? 'wall' : 'floor';
    const furni = volt.gameData.furni(reward.furniClientId, kind);

    return (
        <Flex gap={1} center>
            <div className="battlepass-reward-picture">
                <FurniImage typeId={reward.furniClientId} kind={kind} />
            </div>
            <Text small>{volt.text('battlepass.reward.furni', { amount: reward.amount, name: furni?.name || volt.text('battlepass.reward.unknown_furni') })}</Text>
        </Flex>
    );
};
```
