import type { ExchangePart, ExchangeRule, WiredContract } from '@volt/world';
import { createSignal } from 'solid-js';
import type { RuleEditing } from '../exchange-parts/exchange-parts.tsx';

export type RulePlace = 'reward' | number;

export interface EditedPart {
  readonly rule: RulePlace;
  readonly position: number | undefined;
}

const EMPTY_RULE: ExchangeRule = [];

const listPayments = ({ payments }: WiredContract): readonly ExchangeRule[] =>
  payments.length > 0 ? payments : [EMPTY_RULE];

const readRule = (contract: WiredContract, rule: RulePlace): ExchangeRule =>
  rule === 'reward' ? contract.reward : (listPayments(contract)[rule] ?? EMPTY_RULE);

export type ContractDraft = ReturnType<typeof createContractDraft>;

export const createContractDraft = (readContract: () => WiredContract) => {
  const [contract, setContract] = createSignal<WiredContract>(() => readContract());
  const [edited, setEdited] = createSignal<EditedPart>();
  const change = (wanted: Partial<WiredContract>): void => {
    setContract((previous) => ({ ...previous, ...wanted }));
  };
  const replaceRule = (place: RulePlace, rule: ExchangeRule): void =>
    change(place === 'reward' ? { reward: rule } : { payments: listPayments(contract()).with(place, rule) });
  const editedPart = (): ExchangePart | undefined => {
    const place = edited();
    return place?.position === undefined ? undefined : readRule(contract(), place.rule)[place.position];
  };
  return {
    contract,
    change,
    edited,
    editedPart,
    payments: () => listPayments(contract()),
    addPayment: () => change({ payments: [...listPayments(contract()), EMPTY_RULE] }),
    removePayment: (position: number) => {
      setEdited(undefined);
      change({ payments: listPayments(contract()).toSpliced(position, 1) });
    },
    stopEditing: () => setEdited(undefined),
    savePart: (part: ExchangePart) => {
      const place = edited();
      if (!place) return;
      const rule = readRule(contract(), place.rule);
      replaceRule(place.rule, place.position === undefined ? [...rule, part] : rule.with(place.position, part));
      setEdited(undefined);
    },
    openPart: (rule: RulePlace, position: number) => setEdited({ rule, position }),
    editRule: (rule: RulePlace, addTitle: string): RuleEditing => ({
      addTitle,
      onAdd: () => setEdited({ rule, position: undefined }),
      onRemove: (position) => {
        setEdited(undefined);
        replaceRule(rule, readRule(contract(), rule).toSpliced(position, 1));
      },
    }),
  };
};
