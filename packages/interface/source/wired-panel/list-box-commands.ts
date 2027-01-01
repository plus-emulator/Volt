import type { BoxCommand } from './box-menu.tsx';
import { copySettings, findCopiedSettings } from './copied-settings.ts';
import type { WiredForm } from './wired-form.ts';

interface CommandParts {
  readonly canChange: boolean;
  readonly isPastingInto: boolean;
  readonly onPasteInto: (isPastingInto: boolean) => void;
  readonly onSave: () => void;
}

export const listBoxCommands = (form: WiredForm, parts: CommandParts): readonly BoxCommand[] => {
  const { box, settings } = form;
  const controls = form.controls.wired;
  const isDisabled = !parts.canChange;
  const copied = findCopiedSettings(box);
  const hasPicks = settings().picks.length + settings().secondPicks.length > 0;
  return [
    {
      name: 'wiredfurni.params.menu.copy',
      hint: 'wiredfurni.params.menu.copy_paste.tooltip',
      isDisabled,
      run: () => {
        copySettings(box, settings());
        controls.announce('copied');
      },
    },
    {
      name: 'wiredfurni.params.menu.paste',
      hint: 'wiredfurni.params.menu.copy_paste.tooltip',
      isDisabled: isDisabled || !copied,
      run: () => copied && form.replace(copied),
    },
    {
      name: 'wiredfurni.params.menu.paste_into',
      hint: 'wiredfurni.params.menu.paste_into.tooltip',
      isDisabled,
      isChecked: parts.isPastingInto,
      run: () => parts.onPasteInto(!parts.isPastingInto),
    },
    {
      name: 'wiredfurni.params.menu.clear_picks',
      hasRuler: true,
      isDisabled: isDisabled || !hasPicks,
      run: () => form.change({ picks: [], secondPicks: [] }),
    },
    { name: 'wiredfurni.params.menu.reset', isDisabled, run: () => form.replace(box.usualSettings) },
    { name: 'wiredfurni.params.menu.open_menu', hasRuler: true, run: () => controls.openMenu('open') },
    {
      name: 'wiredfurni.params.menu.save',
      hint: 'wiredfurni.params.menu.save.tooltip',
      hasRuler: true,
      isDisabled,
      run: parts.onSave,
    },
    { name: 'wiredfurni.params.menu.close', run: controls.commands.close },
  ];
};
