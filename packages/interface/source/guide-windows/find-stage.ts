import type { HelpStage } from '@volt/world';

export type StageOf<Kind extends HelpStage['kind']> = Extract<HelpStage, { readonly kind: Kind }>;

const isStage = <Kind extends HelpStage['kind']>(stage: HelpStage, kind: Kind): stage is StageOf<Kind> =>
  stage.kind === kind;

export const findStage = <Kind extends HelpStage['kind']>(
  stage: HelpStage | undefined,
  kind: Kind,
): StageOf<Kind> | undefined => (stage && isStage(stage, kind) ? stage : undefined);
