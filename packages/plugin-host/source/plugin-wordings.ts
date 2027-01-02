import type { PluginApi } from '@volt/plugin-api';
import type { PluginRun } from './plugin-run.ts';
import type { SpeechRewordings } from './speech-rewordings.ts';
import type { TextReplacements } from './text-replacements.ts';

export interface SharedWordings {
  readonly speechRewordings: SpeechRewordings;
  readonly textReplacements: TextReplacements;
}

export const createPluginWordings = (
  run: PluginRun,
  { speechRewordings, textReplacements }: SharedWordings,
): Pick<PluginApi, 'rewordSpeech' | 'textReplacements'> => {
  run.keep(() => {
    speechRewordings.clear(run.id);
    textReplacements.clear(run.id);
  });
  const allowWhileRunning =
    <Inputs extends readonly unknown[]>(act: (...inputs: Inputs) => void) =>
    (...inputs: Inputs): void => {
      if (!run.isStopped) act(...inputs);
    };
  return {
    rewordSpeech: allowWhileRunning((speechId, text) => speechRewordings.reword(run.id, speechId, text)),
    textReplacements: {
      watchMissing: (onMissing) => run.keep(textReplacements.watchMissing(run.id, run.protect(onMissing))),
      replace: allowWhileRunning((replacements) => textReplacements.replace(run.id, replacements)),
      clear: allowWhileRunning(() => textReplacements.clear(run.id)),
    },
  };
};
