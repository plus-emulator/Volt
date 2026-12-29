import { type Component, Errored } from 'solid-js';
import type { PluginRun } from './plugin-run.ts';

export const protectPart =
  <Place extends object>(run: PluginRun, Part: Component<Place>): Component<Place> =>
  (props) => (
    <Errored
      fallback={(error) => {
        run.fail('render', error());
        return undefined;
      }}
    >
      <Part {...props} />
    </Errored>
  );
