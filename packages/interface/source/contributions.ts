import type { Avatar, Friend } from '@volt/world';
import type { Accessor, Component } from 'solid-js';
import type { SelectedFurniture } from './building-controls.ts';
import { type Contribution, ContributionList } from './contribution-list.ts';
import type { FurnitureStack } from './stack-furniture.ts';

export interface PartPlaces {
  readonly chatBar: object;
  readonly conversation: { readonly friend: Friend; readonly text: string };
  readonly hotelView: object;
  readonly purse: object;
  readonly room: object;
}

export interface ButtonTargets {
  readonly avatar: Avatar;
  readonly friend: Friend;
  readonly furniture: SelectedFurniture;
  readonly ownedFurniture: FurnitureStack;
}

export interface PlacedPart<Place extends object> extends Contribution {
  readonly component: Component<Place>;
}

export interface AvatarPart extends PlacedPart<object> {
  readonly playerId: number;
  readonly isKeptInView?: boolean;
}

export interface TargetButton<Target> extends Contribution {
  readonly title: string;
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
  readonly title: string;
  readonly isOpen: Accessor<boolean>;
  readonly component: Component;
  readonly onClose: () => void;
}

export interface SwitchSetting extends Contribution {
  readonly title: string;
  readonly isOn: Accessor<boolean>;
  readonly onChange: (isOn: boolean) => void;
}

interface ChatCommand extends Contribution {
  readonly onUse: (words: readonly string[]) => void;
}

interface QuestionField {
  readonly type: 'number' | 'text';
  readonly text: string;
  readonly longestText: number;
}

export interface Question extends Contribution {
  readonly title: string;
  readonly text: string;
  readonly acceptTitle: string;
  readonly declineTitle: string | undefined;
  readonly field: QuestionField | undefined;
  readonly onAnswer: (answer: string | undefined) => void;
}

export interface Contributions {
  readonly avatarParts: ContributionList<AvatarPart>;
  readonly chatCommands: ContributionList<ChatCommand>;
  readonly panels: ContributionList<ContributedPanel>;
  readonly questions: ContributionList<Question>;
  readonly settings: ContributionList<SwitchSetting>;
  readonly toolbarButtons: ContributionList<ToolbarButton>;
  readonly parts: { readonly [Name in keyof PartPlaces]: ContributionList<PlacedPart<PartPlaces[Name]>> };
  readonly buttons: { readonly [Name in keyof ButtonTargets]: ContributionList<TargetButton<ButtonTargets[Name]>> };
}

export const createContributions = (): Contributions => ({
  avatarParts: new ContributionList(),
  chatCommands: new ContributionList(),
  panels: new ContributionList(),
  questions: new ContributionList(),
  settings: new ContributionList(),
  toolbarButtons: new ContributionList(),
  parts: {
    chatBar: new ContributionList(),
    conversation: new ContributionList(),
    hotelView: new ContributionList(),
    purse: new ContributionList(),
    room: new ContributionList(),
  },
  buttons: {
    avatar: new ContributionList(),
    friend: new ContributionList(),
    furniture: new ContributionList(),
    ownedFurniture: new ContributionList(),
  },
});
