import type { PluginApi, ServerQuestion } from '@volt/plugin-api';
import { type Accessor, createSignal } from 'solid-js';
import { askPickUp, type BuildResult, type SelectionMessage, selectionMessage } from './generated/messages.ts';

type DoneText = 'grow' | 'move' | 'copy' | 'change' | 'pick_up' | 'undo' | 'redo';

export interface BuildTool {
  readonly selection: Accessor<SelectionMessage>;
  readonly report: Accessor<string>;
  readonly isBusy: Accessor<boolean>;
  readonly forgetReport: () => void;
  readonly run: (question: ServerQuestion<BuildResult>, doneText?: DoneText) => Promise<void>;
  readonly pickUp: () => Promise<void>;
}

const EMPTY_SELECTION: SelectionMessage = { count: 0, limit: 0, canUndo: false, canRedo: false, furni: [] };

export const createBuildTool = ({ messages, notices, text }: PluginApi): BuildTool => {
  const [selection, setSelection] = createSignal(EMPTY_SELECTION);
  const [report, setReport] = createSignal('');
  const [isBusy, setIsBusy] = createSignal(false);
  messages.listen(selectionMessage, setSelection);

  const describe = (result: BuildResult | undefined, doneText: DoneText | undefined): string => {
    if (!result) return text('error.no_answer');
    const { done = 0, error, failed = 0, ok } = result;
    if (!ok) return text(`error.${error || 'failed'}`);
    if (!doneText) return '';
    const doneReport = text(`done.${doneText}`, { done });
    return failed > 0 ? `${doneReport} ${text('done.failed', { failed })}` : doneReport;
  };

  const run: BuildTool['run'] = async (question, doneText) => {
    if (isBusy()) return;
    setIsBusy(true);
    setReport(describe(await messages.ask(question), doneText));
    setIsBusy(false);
  };

  const pickUp = async (): Promise<void> => {
    const isSure = await notices.confirm({
      title: text('pick_up'),
      text: text('pick_up.confirm', { count: selection().count }),
      acceptTitle: text('pick_up'),
      declineTitle: text('cancel'),
    });
    if (isSure) await run(askPickUp(), 'pick_up');
  };

  return { selection, report, isBusy, forgetReport: () => setReport(''), run, pickUp };
};
