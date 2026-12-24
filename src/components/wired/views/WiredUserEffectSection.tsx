import { useEffect, useMemo, useState } from 'react';
import { LocalizeText } from '../../../api';
import { useWired } from '../../../hooks';
import { WiredAdvancedSourceRow } from './WiredAdvancedSourceRows';
import { WiredDropdown, WiredDropdownOption } from './WiredDropdown';
import { WiredSection } from './WiredSection';

const USER_EFFECTS_CONTEXT = 13;
const FROM_FURNI = -2;

const l = (key: string) => LocalizeText(`wiredfurni.params.user_effect.${key}`);

/** The effect of the user effect boxes: one of the server's list, or the effect of furni. Ints [effectId, fromFurni]. */
export const useWiredUserEffect = () => {
    const { trigger = null } = useWired();
    const [selected, setSelected] = useState(0);
    const fromFurni = selected === FROM_FURNI;

    const options = useMemo(() => {
        const context = trigger?.contexts?.find((entry) => entry.type === USER_EFFECTS_CONTEXT);

        return (context?.userEffectIds ?? []).flatMap((id): WiredDropdownOption[] =>
            id === 0 ? [{ id, label: l('none') }, { id: FROM_FURNI, label: l('from_fx_furniture') }] : [{ id, label: LocalizeText(`fx_${id}`) }]
        );
    }, [trigger]);

    useEffect(() => {
        if (trigger) setSelected(trigger.intData[1] ? FROM_FURNI : (trigger.intData[0] ?? 0));
    }, [trigger]);

    const rows: WiredAdvancedSourceRow[] = [
        { kind: 'furni', slot: 0, title: 'wiredfurni.params.user_effect.fx_furniture', disabled: !fromFurni, pickCount: true },
        { kind: 'users', slot: 0 }
    ];

    return {
        intParams: fromFurni ? [0, 1] : [selected, 0],
        rows,
        section: (
            <WiredSection title={l('selection')}>
                <WiredDropdown caption={l('selection')} options={options} value={selected} onChange={setSelected} />
            </WiredSection>
        )
    };
};
