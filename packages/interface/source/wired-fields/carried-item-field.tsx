import { createMemo, Loading } from 'solid-js';
import { PushButton } from '../push-button/push-button.tsx';
import type { WiredField } from '../wired-panel/wired-form.ts';
import { WiredSelect } from '../wired-select/wired-select.tsx';
import type { FieldText } from './field-text.ts';
import { section } from './section.tsx';

const nameItem = (itemId: number): string => `handitem${itemId}`;

export const carriedItem = (hint: FieldText, offered: readonly number[]): WiredField =>
  section('wiredfurni.params.handitem', [
    (props) => {
      const titles = createMemo(() => props.form.controls.announcements.loadCarriedItemTitles());
      const chosen = () => props.form.readNumber(0);
      const options = () =>
        [...new Set([...offered, chosen()])].map((itemId) => ({
          value: itemId,
          title: titles().get(nameItem(itemId)) ?? nameItem(itemId),
        }));
      return (
        <>
          <Loading>
            <WiredSelect
              title={props.form.text(hint)}
              options={options()}
              value={chosen()}
              onChange={(itemId) => props.form.writeNumber(0, itemId)}
            />
          </Loading>
          <PushButton
            onPress={() => props.form.writeNumber(0, props.form.controls.wired.readOwnAvatar().carriedItemId)}
          >
            {props.form.text('wiredfurni.params.capture.handitem')}
          </PushButton>
        </>
      );
    },
  ]);
