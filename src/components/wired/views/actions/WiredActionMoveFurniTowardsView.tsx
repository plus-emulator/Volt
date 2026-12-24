import { FC, useEffect, useState } from 'react';
import { LocalizeText, WiredFurniType } from '../../../../api';
import { useWired } from '../../../../hooks';
import { WiredCollapsibleSection } from '../WiredCollapsibleSection';
import { WiredFurniSelectionSourceRow } from '../WiredFurniSelectionSourceRow';
import { nativeSourceOptions } from '../WiredSourcesSelector';
import { WiredUsageInfoSection } from '../WiredUsageSection';
import { clampInt, useFurniPickRow, useWiredSourceSlots, WiredCinematicTargetSection, WiredLabelledNumber } from './cinematic/WiredCinematicParts';
import { WiredActionBaseView } from './WiredActionBaseView';

const MAX_TILES = 100;

/** `wf_act_move_furni_towards` (81): ints [targetIsUser, tiles]. Furni slot 0 moves, furni slot 1 or user slot 0 is the target. */
export const WiredActionMoveFurniTowardsView: FC<{}> = () => {
    const { trigger = null, setIntParams = null, setStringParam = null } = useWired();
    const [targetIsUser, setTargetIsUser] = useState(true);
    const [tiles, setTiles] = useState(1);
    const slots = useWiredSourceSlots();
    const movers = useFurniPickRow(slots.furni(0, 100));

    useEffect(() => {
        if (!trigger) return;

        setTargetIsUser(trigger.intData[0] !== 0);
        setTiles(clampInt(trigger.intData[1], 1, MAX_TILES, 1));
    }, [trigger]);

    const save = () => {
        setIntParams([targetIsUser ? 1 : 0, tiles]);
        setStringParam('');
    };

    return (
        <WiredActionBaseView
            hasSpecialInput={true}
            nativeLayout={true}
            advancedAlwaysVisible={true}
            showSelection={false}
            requiresFurni={WiredFurniType.STUFF_SELECTION_OPTION_BY_ID}
            save={save}
            footer={
                <>
                    <WiredFurniSelectionSourceRow
                        title="wiredfurni.params.sources.furni.title.mv.0"
                        options={nativeSourceOptions(trigger?.inputSources?.furniAllowed?.[0], 'furni')}
                        value={slots.furni(0, 100)}
                        {...movers.row}
                        onChange={(value) => slots.setFurni(0, value)}
                    />
                    <WiredCinematicTargetSection
                        dualPicks
                        title="wiredfurni.params.sources.merged.title.target_location"
                        targetIsUser={targetIsUser}
                        onTargetChange={setTargetIsUser}
                        furniSlot={1}
                        userSlot={0}
                    />
                </>
            }
        >
            <WiredUsageInfoSection text="wiredfurni.params.move_towards.usage_info" />
            <WiredCollapsibleSection title={LocalizeText('wiredfurni.params.move_towards.distance')}>
                <WiredLabelledNumber label="wiredfurni.params.move_towards.tiles" value={tiles} min={1} max={MAX_TILES} onChange={setTiles} />
            </WiredCollapsibleSection>
        </WiredActionBaseView>
    );
};
