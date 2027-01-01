import type { WiredBox, WiredEdit, WiredReply } from '@volt/world';
import { type Accessor, createEffect, createSignal, onCleanup, untrack } from 'solid-js';
import { rememberVariables } from '../variable-chooser/recent-variables.ts';
import { isSameType } from './copied-settings.ts';
import { explainRefusal } from './explain-refusal.ts';
import type { WiredForm } from './wired-form.ts';

export const followSaving = (form: WiredForm, reply: Accessor<WiredReply | undefined>) => {
  const { box, controls } = form;
  const { wired } = controls;
  const [isPastingInto, setIsPastingInto] = createSignal(false);
  const [isSaving, setIsSaving] = createSignal(false);
  const alertFault = (fault: string): void => controls.showAlert(form.text('wiredfurni.error.title'), fault);
  let awaited: WiredEdit | undefined;
  createEffect(reply, (received) => {
    if (!received || received.kind === 'keyCreated') return;
    setIsSaving(false);
    if (received.kind === 'saved') {
      if (awaited) controls.announce(awaited);
      else wired.close();
    } else alertFault(explainRefusal(received.reason, received.details, form.text));
    awaited = undefined;
  });
  const saveInto = (target: WiredBox, edit?: WiredEdit): void => {
    const fault = untrack(() => form.findFault());
    if (fault) {
      alertFault(form.text(fault));
      return;
    }
    const settings = untrack(form.settings);
    awaited = edit;
    setIsSaving(true);
    rememberVariables(settings.variableIds);
    controls.save(target, settings);
  };
  onCleanup(
    wired.catchBoxes((used) => {
      if (!untrack(isPastingInto)) return false;
      if (isSameType(used, box)) saveInto(used, 'pastedInto');
      else controls.announce('pasteRefused');
      return true;
    }),
  );
  return {
    isPastingInto,
    isSaving,
    setIsPastingInto,
    save: () => saveInto(box),
    saveAndStay: () => saveInto(box, 'saved'),
  };
};
