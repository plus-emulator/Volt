import { type Component, Errored, Loading } from 'solid-js';
import type { PluginRun } from './plugin-run.ts';

export const protectPanel =
  <Place extends object>(run: PluginRun, Content: Component<Place>): Component<Place> =>
  (props) => (
    <Errored
      fallback={(error) => {
        run.fail('render', error());
        return undefined;
      }}
    >
      <Content {...props} />
    </Errored>
  );

export const protectPart = <Place extends object>(run: PluginRun, Part: Component<Place>): Component<Place> =>
  protectPanel(run, (props) => (
    <Loading>
      <Part {...props} />
    </Loading>
  ));
