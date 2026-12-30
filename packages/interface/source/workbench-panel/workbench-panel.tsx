import type { WorkbenchContent } from '@volt/world';
import { Loading, Match, Switch } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { PanelBody } from '../panel-body/panel-body.tsx';
import type { RoomControls } from '../room-controls.ts';
import { createWorkshop } from './create-workshop.ts';
import { MaterialGrid } from './material-grid.tsx';
import { Mixture } from './mixture.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { RecipeDetails } from './recipe-details.tsx';
import styles from './workbench-panel.module.css';

interface WorkbenchPanelProps {
  readonly workbench: WorkbenchContent;
  readonly controls: RoomControls;
}

const Shelves = (props: { readonly workshop: ReturnType<typeof createWorkshop> }) => {
  const text = useWindowTexts();
  return (
    <div class={styles['column']}>
      <MaterialGrid
        title={text('crafting.title.products')}
        materials={props.workshop.recipes()}
        onSelect={props.workshop.openRecipe}
      />
      <MaterialGrid
        title={text('crafting.title.mixer')}
        materials={props.workshop.stock()}
        onSelect={props.workshop.addIngredient}
      />
    </div>
  );
};

const Workbench = (props: WorkbenchPanelProps) => {
  const { contents, player, room } = props.controls;
  const text = useWindowTexts();
  const workshop = createWorkshop(props.controls, () => props.workbench);
  const { findMaterial, mixture, recipeCode } = workshop;
  const isOwn = followSource(
    room,
    ({ floorFurniture }) => floorFurniture.get(props.workbench.furnitureId)?.ownerId === player.details?.id,
  );
  const describeStatus = (): string => {
    const { craftables, outcome } = props.workbench;
    if (!isOwn()) return text('crafting.btn.notowner');
    if (!craftables) return text('crafting.info.working');
    if (!outcome) return text('crafting.info.start');
    if (!outcome.madeClassName) return text('crafting.info.mixer.nohit');
    return `${text('crafting.info.result.ok')} ${findMaterial()(outcome.madeClassName).title}`;
  };
  return (
    <div class={styles['workbench']}>
      <Shelves workshop={workshop} />
      <div class={styles['mixer']}>
        <p>{describeStatus()}</p>
        <Switch>
          <Match when={recipeCode()}>
            {(code) => (
              <RecipeDetails
                workbench={props.workbench}
                recipeCode={code()}
                findMaterial={findMaterial()}
                isOwn={isOwn()}
                controls={contents.workbench}
              />
            )}
          </Match>
          <Match when={mixture().length > 0}>
            <Mixture
              workbench={props.workbench}
              mixture={mixture()}
              isOwn={isOwn()}
              controls={contents.workbench}
              onRemove={workshop.removeIngredient}
            />
          </Match>
        </Switch>
      </div>
    </div>
  );
};

const WORKBENCH_RULES: WindowRules = { size: [543, 407], place: 'center', margins: [36, 3, 3] };

export const WorkbenchPanel = (props: WorkbenchPanelProps) => {
  loadPanelArt('crafting');
  const text = useWindowTexts();
  return (
    <Panel
      title={text('crafting.title')}
      frame="teal"
      rules={WORKBENCH_RULES}
      onClose={props.controls.contents.contents.close}
    >
      <Loading fallback={<PanelBody>Loading the recipes…</PanelBody>}>
        <Workbench workbench={props.workbench} controls={props.controls} />
      </Loading>
    </Panel>
  );
};
