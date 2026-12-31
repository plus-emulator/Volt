import type { BoxCommand } from './box-menu.tsx';
import { copySettings, findCopiedSettings } from './copied-settings.ts';
import type { WiredForm } from './wired-form.ts';

interface CommandParts {
  readonly canChange: boolean;
  readonly onSave: () => void;
}

export const listBoxCommands = (form: WiredForm, { canChange, onSave }: CommandParts): readonly BoxCommand[] => {
  const { box, controls, settings } = form;
  const hasPicks = settings().picks.length + settings().secondPicks.length > 0;
  return [
    { name: 'wiredfurni.params.menu.copy', run: () => copySettings(box, settings()) },
    {
      name: 'wiredfurni.params.menu.paste',
      isDisabled: !canChange,
      run: () => form.change(findCopiedSettings(box) ?? {}),
    },
    {
      name: 'wiredfurni.params.menu.clear_picks',
      hasRuler: true,
      isDisabled: !canChange || !hasPicks,
      run: () => form.change({ picks: [], secondPicks: [] }),
    },
    { name: 'wiredfurni.params.menu.reset', isDisabled: !canChange, run: () => form.change(box.usualSettings) },
    { name: 'wiredfurni.params.menu.open_menu', hasRuler: true, run: () => controls.openMenu('open') },
    { name: 'wiredfurni.params.menu.save', hasRuler: true, isDisabled: !canChange, run: onSave },
    { name: 'wiredfurni.params.menu.close', run: controls.wired.close },
  ];
};
