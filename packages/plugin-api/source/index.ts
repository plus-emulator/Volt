import { lazy } from 'solid-js';

export { PaintedImage } from '@volt/interface/painted-image';
export { PushButton } from '@volt/interface/push-button';

const loadParts = () => import('./parts-on-demand.ts');
export const CheckField = lazy(loadParts, { export: 'CheckField' });
export const FigureImage = lazy(loadParts, { export: 'FigureImage' });
export const IconCell = lazy(loadParts, { export: 'IconCell' });
export const LabelledField = lazy(loadParts, { export: 'LabelledField' });
export const NumberInput = lazy(loadParts, { export: 'NumberInput' });
export const ProgressBar = lazy(loadParts, { export: 'ProgressBar' });
export const RewardImage = lazy(loadParts, { export: 'RewardImage' });
export const SelectField = lazy(loadParts, { export: 'SelectField' });
export const SliderField = lazy(loadParts, { export: 'SliderField' });
export const TabBar = lazy(loadParts, { export: 'TabBar' });
export const TextField = lazy(loadParts, { export: 'TextField' });
export const VirtualGrid = lazy(loadParts, { export: 'VirtualGrid' });
export type {
  AvatarPart,
  ButtonTargets,
  FurniturePainter,
  LampSettings,
  FoundFurniture,
  FurnitureSearch,
  PartPlaces,
  PlacedPart,
  RewardDescriber,
  RewardDescription,
  TargetButton,
} from '@volt/interface';
export { followTimeLeft } from './follow-time-left.ts';
export {
  CREDITS_TYPE,
  type Friend,
  type Guard,
  isDictionaryOf,
  isListOf,
  isMissingOr,
  isNothingOr,
  isNumber,
  isOneOf,
  isRecordOf,
  isText,
  isTrueOrFalse,
  type Reward,
  type WarehouseFurniture,
} from '@volt/world';
export type { ClientMessage, PluginMessenger, ServerMessage, ServerQuestion } from './messages.ts';
export type * from './plugin.ts';
