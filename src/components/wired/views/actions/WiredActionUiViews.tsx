import { FC, useEffect, useState } from 'react';
import { LocalizeText, WiredFurniType } from '../../../../api';
import { useWired } from '../../../../hooks';
import { WiredUiSources } from '../common/WiredUiSources';
import { WiredCollapsibleSection } from '../WiredCollapsibleSection';
import { WiredCheckboxOption } from '../WiredOptions';
import { WiredSection } from '../WiredSection';
import { WiredActionBaseView } from './WiredActionBaseView';

/** Both Wired UI effects save one checkbox as ints [checked]. */
const WiredActionUiView: FC<{ title: string; option: string; collapsed: boolean }> = ({ title, option, collapsed }) => {
    const { trigger = null, setIntParams = null, setStringParam = null } = useWired();
    const [checked, setChecked] = useState(false);

    useEffect(() => {
        if (trigger) setChecked((trigger.intData?.[0] ?? 0) !== 0);
    }, [trigger]);

    const save = () => {
        setIntParams([checked ? 1 : 0]);
        setStringParam('');
    };

    const checkbox = <WiredCheckboxOption checked={checked} label={LocalizeText(option)} last={true} onChange={setChecked} />;

    return (
        <WiredActionBaseView hasSpecialInput={true} nativeLayout={true} requiresFurni={WiredFurniType.STUFF_SELECTION_OPTION_BY_ID} showSelection={false}
            advancedAlwaysVisible={true} save={save} footer={<WiredUiSources users={true} />}>
            {collapsed
                ? <WiredCollapsibleSection title={LocalizeText(title)}>{checkbox}</WiredCollapsibleSection>
                : <WiredSection title={LocalizeText(title)}>{checkbox}</WiredSection>}
        </WiredActionBaseView>
    );
};

/** `wf_act_open_ui`: ints [closeExistingWindow]. */
export const WiredActionOpenUiView: FC<{}> = () => (
    <WiredActionUiView title="wired.ui.replacement" option="wiredfurni.params.open_ui.option" collapsed={false} />
);

/** `wf_act_close_ui`: ints [closeWindowGroup]. */
export const WiredActionCloseUiView: FC<{}> = () => (
    <WiredActionUiView title="wired.ui.window_id" option="wiredfurni.params.close_ui.option" collapsed={true} />
);
