import { FC, useState } from 'react';
import { IsPhoneLayout, useVoltLayout } from '../../api';
import { Column } from '../../common';
import { useCinematicCameraControlled } from '../../hooks';
import { OfferView } from '../catalog/views/targeted-offer/OfferView';
import { GroupRoomInformationView } from '../groups/views/GroupRoomInformationView';
import { NewFeatureNotificationsView } from '../new-feature/NewFeatureNotificationsView';
import { QuestTrackerView } from '../quests/QuestTrackerView';
import { MysteryBoxExtensionView } from '../room/widgets/mysterybox/MysteryBoxExtensionView';
import { RoomPromotesWidgetView } from '../room/widgets/room-promotes/RoomPromotesWidgetView';
import { InterfacePart } from '../../shell/interfacePart';
import { PlaceView } from '../../shell/namedPlaces';

export const RightSideView: FC<{}> = (props) => {
    const isPhone = IsPhoneLayout(useVoltLayout());
    const [isExtensionsOpen, setIsExtensionsOpen] = useState(false);
    // While Wired holds the camera the extension area keeps only the purse, which turns into the settings button.
    const cinematicControlled = useCinematicCameraControlled();

    return (
        <div className="volt-right-side absolute top-0 right-1 z-10 w-[min(230px,calc(100vw-16px))] sm:w-[min(230px,calc(100vw-20px))] h-[calc(100%-55px)] pointer-events-none">
            {/* extension_grid_xml: 2px item spacing; the grid sits at y = 3 - 8 while the purse is in it, and at y = 3 while Wired holds the camera. */}
            <Column gap={0} position="relative" alignItems="end" className={`${cinematicControlled ? 'mt-[3px]' : '-mt-[5px]'} w-full gap-[2px]`}>
                <div className="volt-right-side__purse relative left-px w-[230px] shrink-0">
                    <InterfacePart id="core.purse" />
                </div>
                {isPhone && !cinematicControlled && (
                    <button
                        aria-expanded={isExtensionsOpen}
                        aria-label={isExtensionsOpen ? 'Hide extras' : 'Show extras'}
                        className="volt-touch-extensions-toggle pointer-events-auto"
                        type="button"
                        onClick={() => setIsExtensionsOpen((value) => !value)}
                    />
                )}
                <div
                    className="volt-touch-extensions contents"
                    data-open={isPhone ? isExtensionsOpen : undefined}
                    style={cinematicControlled ? { display: 'none' } : undefined}
                >
                    {/* AIR attaches the new_feature_<key> bars 2 s after start, below the purse. */}
                    <NewFeatureNotificationsView />
                    <QuestTrackerView />
                    <GroupRoomInformationView />
                    <OfferView />
                    <RoomPromotesWidgetView />
                    <MysteryBoxExtensionView />
                </div>
                <PlaceView name="right-side.notifications" standard={false} className="contents" />
            </Column>
        </div>
    );
};
