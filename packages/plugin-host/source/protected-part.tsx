import { type Component, Errored, Loading } from 'solid-js';
import type { PluginRun } from './plugin-run.ts';

type RenderFailure = 'fail' | 'crash';

export const protectPanel =
  <Place extends object>(
    run: PluginRun,
    Content: Component<Place>,
    failure: RenderFailure = 'fail',
  ): Component<Place> =>
  (props) => (
    <Errored
      fallback={(error) => {
        run[failure]('render', error());
        return undefined;
      }}
    >
      <Content {...props} />
    </Errored>
  );

export const protectPart = <Place extends object>(
  run: PluginRun,
  Part: Component<Place>,
  failure?: RenderFailure,
): Component<Place> =>
  protectPanel(
    run,
    (props) => (
      <Loading>
        <Part {...props} />
      </Loading>
    ),
    failure,
  );
