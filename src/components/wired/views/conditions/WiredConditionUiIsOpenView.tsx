import { FC, useEffect, useState } from 'react';
import { LocalizeText, WiredFurniType } from '../../../../api';
import { useWired } from '../../../../hooks';
import { WiredUiSources } from '../common/WiredUiSources';
import { WiredCollapsibleSection } from '../WiredCollapsibleSection';
import { WiredCheckboxOption } from '../WiredOptions';
import { WiredConditionBaseView } from './WiredConditionBaseView';

/** `wf_cnd_ui_is_open` and `wf_cnd_ui_not_open`: ints [matchWindowGroup]. */
export const WiredConditionUiIsOpenView: FC<{}> = () => {
    const { trigger = null, setIntParams = null, setStringParam = null } = useWired();
    const [matchWindowGroup, setMatchWindowGroup] = useState(false);

    useEffect(() => {
        if (trigger) setMatchWindowGroup((trigger.intData?.[0] ?? 0) !== 0);
    }, [trigger]);

    const save = () => {
        setIntParams([matchWindowGroup ? 1 : 0]);
        setStringParam('');
    };

    return (
        <WiredConditionBaseView hasSpecialInput={true} nativeLayout={true} requiresFurni={WiredFurniType.STUFF_SELECTION_OPTION_BY_ID} showSelection={false}
            advancedAlwaysVisible={true} save={save} footer={<WiredUiSources users={true} />}>
            <WiredCollapsibleSection title={LocalizeText('wired.ui.window_id')}>
                <WiredCheckboxOption checked={matchWindowGroup} label={LocalizeText('wiredfurni.params.ui_is_open.option')} last={true} onChange={setMatchWindowGroup} />
            </WiredCollapsibleSection>
        </WiredConditionBaseView>
    );
};
