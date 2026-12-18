import { FC, useEffect, useState } from 'react';
import { LocalizeText, WiredFurniType } from '../../../../api';
import { useWired } from '../../../../hooks';
import { WiredDropdown } from '../WiredDropdown';
import { WiredSection } from '../WiredSection';
import { WiredSourceTypeSelector } from '../WiredSourceTypeSelector';
import { WiredTriggerBaseView } from './WiredTriggerBaseView';

const USER_MENU = 1;
const UNCONFIGURED = -1;
const CONTEXT_MENU_OPTIONS = 11;

/** `wf_trg_click_context_menu` (trigger 35): ints [menuType], string = the chosen button id, empty when not configured. */
export const WiredTriggerClickContextMenuView: FC<{}> = () => {
    const { trigger = null, setIntParams = null, setStringParam = null } = useWired();
    const [menuType, setMenuType] = useState(USER_MENU);
    const [buttonId, setButtonId] = useState('');
    const context = trigger?.contexts?.find(entry => entry.type === CONTEXT_MENU_OPTIONS);
    const options = (context?.type === CONTEXT_MENU_OPTIONS ? context.options : []).filter(option => option.userMenu === (menuType === USER_MENU));
    const selected = options.find(option => option.buttonId === buttonId)?.id ?? UNCONFIGURED;

    useEffect(() => {
        if (!trigger) return;

        setMenuType(trigger.intData?.[0] ?? USER_MENU);
        setButtonId(trigger.stringData ?? '');
    }, [trigger]);

    const save = () => {
        setIntParams([menuType]);
        setStringParam(selected === UNCONFIGURED ? '' : buttonId);
    };

    return (
        <WiredTriggerBaseView hasSpecialInput={true} nativeLayout={true} requiresFurni={WiredFurniType.STUFF_SELECTION_OPTION_NONE} save={save}
            headerControls={<WiredSourceTypeSelector types={['furni', 'user']} value={menuType === USER_MENU ? 'user' : 'furni'} onChange={type => setMenuType(type === 'user' ? USER_MENU : 0)} />}>
            <WiredSection title={LocalizeText('wiredfurni.context_menu.id')}>
                <WiredDropdown caption={LocalizeText('wiredfurni.context_menu.choose')} value={selected}
                    options={[{ id: UNCONFIGURED, label: LocalizeText('wiredfurni.context_menu.unconfigured') }, ...options.map(option => ({ id: option.id, label: option.buttonId }))]}
                    onChange={id => setButtonId(options.find(option => option.id === id)?.buttonId ?? '')} />
            </WiredSection>
        </WiredTriggerBaseView>
    );
};
