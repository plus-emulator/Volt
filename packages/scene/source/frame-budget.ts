export type DrawUrgency = 'building' | 'later' | 'soon' | 'now';

export const isHeldBack = (urgency: DrawUrgency): urgency is 'building' | 'later' =>
  urgency === 'building' || urgency === 'later';

export interface FrameBudget {
  readonly canWait: boolean;
  readonly hasTimeLeft: () => boolean;
  readonly mostNewPixels: number;
  readonly mostFirstPoses: number;
}
