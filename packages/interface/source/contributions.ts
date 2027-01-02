import type { Avatar, Friend, PastSpeech, RoomListing } from '@volt/world';
import type { Accessor, Component } from 'solid-js';
import type { SelectedFurniture } from './building-controls.ts';
import { type ChatRewordings, createChatRewordings } from './chat-rewordings.ts';
import { type Contribution, ContributionList, keepAddedOrder } from './contribution-list.ts';
import type { PartReplacement } from './interface-part/interface-part.tsx';
import type { Frame } from './panel/frames.ts';
import type { FurnitureStack } from './stack-furniture.ts';
import { createTextReplacing, type TextReplacing } from './text-replacing.ts';
import type { Wording } from './window-texts.tsx';

export interface PartPlaces {
  readonly avatarCard: { readonly avatar: Avatar };
  readonly chatBar: object;
  readonly conversation: { readonly friend: Friend; readonly text: string };
  readonly furnitureCard: { readonly furniture: SelectedFurniture };
  readonly hotelView: object;
  readonly purse: object;
  readonly reception: object;
  readonly room: object;
  readonly settings: object;
}

export interface ButtonTargets {
  readonly avatar: Avatar;
  readonly companion: Avatar;
  readonly friend: Friend;
  readonly furniture: SelectedFurniture;
  readonly ownedFurniture: FurnitureStack;
  readonly pastSpeech: PastSpeech;
  readonly roomListing: RoomListing;
}

export interface PlacedPart<Place extends object> extends Contribution {
  readonly component: Component<Place>;
}

export interface AvatarPart extends PlacedPart<object> {
  readonly playerId: number;
  readonly isKeptInView?: boolean;
}

export interface TargetButton<Target> extends Contribution {
  readonly title: Wording;
  readonly isVisible?: (target: Target) => boolean;
  readonly onPress: (target: Target) => void;
}

export interface ToolbarButton extends Contribution {
  readonly title: string;
  readonly iconUrl: string;
  readonly count: Accessor<number>;
  readonly isVisible: Accessor<boolean>;
  readonly onPress: () => void;
}

export interface ContributedPanel extends Contribution {
  readonly title: Accessor<string>;
  readonly width?: number;
  readonly isOpen: Accessor<boolean>;
  readonly component: Component;
  readonly onClose: () => void;
}

interface SwitchSetting extends Contribution {
  readonly title: string;
  readonly isOn: Accessor<boolean>;
  readonly onChange: (isOn: boolean) => void;
}

interface HotelLink extends Contribution {
  readonly onOpen: (link: string) => void;
}

export type NewsKind = 'bonusRare' | 'promotions';

interface HiddenNews extends Contribution {
  readonly kind: NewsKind;
}

interface ChatCommand extends Contribution {
  readonly onUse: (words: readonly string[]) => void;
}

interface QuestionField {
  readonly type: 'number' | 'text';
  readonly text: string;
  readonly longestText: number;
}

interface QuestionLink {
  readonly title: string;
  readonly address: string;
}

export interface Question extends Contribution {
  readonly frame?: Frame | undefined;
  readonly title: Wording;
  readonly text: Wording;
  readonly links?: readonly QuestionLink[] | undefined;
  readonly acceptTitle: Wording;
  readonly declineTitle: Wording | undefined;
  readonly field: QuestionField | undefined;
  readonly onAnswer: (answer: string | undefined) => void;
}

export interface Contributions {
  readonly chatRewordings: ChatRewordings;
  readonly textReplacing: TextReplacing;
  readonly avatarParts: ContributionList<AvatarPart>;
  readonly chatCommands: ContributionList<ChatCommand>;
  readonly hiddenNews: ContributionList<HiddenNews>;
  readonly links: ContributionList<HotelLink>;
  readonly panels: ContributionList<ContributedPanel>;
  readonly partReplacements: ContributionList<PartReplacement>;
  readonly questions: ContributionList<Question>;
  readonly settings: ContributionList<SwitchSetting>;
  readonly meMenuButtons: ContributionList<ToolbarButton>;
  readonly roomTools: ContributionList<ToolbarButton>;
  readonly toolbarButtons: ContributionList<ToolbarButton>;
  readonly parts: { readonly [Name in keyof PartPlaces]: ContributionList<PlacedPart<PartPlaces[Name]>> };
  readonly buttons: { readonly [Name in keyof ButtonTargets]: ContributionList<TargetButton<ButtonTargets[Name]>> };
}

export const createContributions = (): Contributions => ({
  chatRewordings: createChatRewordings(),
  textReplacing: createTextReplacing(),
  avatarParts: new ContributionList(),
  chatCommands: new ContributionList(),
  hiddenNews: new ContributionList(),
  links: new ContributionList(),
  panels: new ContributionList(),
  partReplacements: new ContributionList(keepAddedOrder),
  questions: new ContributionList(keepAddedOrder),
  settings: new ContributionList(),
  meMenuButtons: new ContributionList(),
  roomTools: new ContributionList(),
  toolbarButtons: new ContributionList(),
  parts: {
    avatarCard: new ContributionList(),
    chatBar: new ContributionList(),
    conversation: new ContributionList(),
    furnitureCard: new ContributionList(),
    hotelView: new ContributionList(),
    purse: new ContributionList(),
    reception: new ContributionList(),
    room: new ContributionList(),
    settings: new ContributionList(),
  },
  buttons: {
    avatar: new ContributionList(),
    companion: new ContributionList(),
    friend: new ContributionList(),
    furniture: new ContributionList(),
    ownedFurniture: new ContributionList(),
    pastSpeech: new ContributionList(),
    roomListing: new ContributionList(),
  },
});
