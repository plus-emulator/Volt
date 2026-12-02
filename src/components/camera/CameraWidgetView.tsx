import { GetSessionDataManager } from '@volt/renderer';
import { FC, useMemo, useState } from 'react';
import { CameraEffectSelection, deleteTrustedCamera, GetConfigurationValue, LocalizeText } from '../../api';
import { lazyWindow } from '../../common/lazyWindow';
import { useAchievements, useCamera, useNotification } from '../../hooks';
import { useCameraWindowStore } from '../../state/cameraWindowStore';
import { getCameraAchievementLevel } from './CameraAirUtilities';
import { useCameraWindowActions } from './useCameraWindowActions';

const MODE_NONE: number = 0;
const MODE_EDITOR: number = 2;
const MODE_CHECKOUT: number = 3;

const LazyCameraWidgetContent = lazyWindow(
    () => import('./CameraWidgetContent').then((module) => ({ default: module.CameraWidgetContent })),
    'CameraWidget'
);

export const CameraWidgetView: FC<{}> = () => {
    const mode = useCameraWindowStore((state) => state.mode);
    const setMode = useCameraWindowStore((state) => state.setMode);
    const [checkoutEffects, setCheckoutEffects] = useState<CameraEffectSelection[]>([]);
    const [checkoutZoom, setCheckoutZoom] = useState(false);
    const {
        availableEffects = [],
        selectedPictureIndex = -1,
        setSelectedPictureIndex = null,
        setActivePictureSlotIndex = null,
        cameraRoll = Array(5).fill(null),
        setCameraRoll = null,
        price = { credits: 0, duckets: 0, publishDucketPrice: 0 }
    } = useCamera();
    const { achievementCategories = [] } = useAchievements();
    const { simpleAlert = null } = useNotification();
    const { openCamera, closeCamera } = useCameraWindowActions();

    const myLevel = useMemo(() => getCameraAchievementLevel(achievementCategories), [achievementCategories]);

    const checkoutPictureUrl = (pictureUrl: string, effects: CameraEffectSelection[] = [], zoom = false) => {
        if (GetSessionDataManager().isSafetyLocked) {
            simpleAlert(LocalizeText('notifications.text.safety_locked'), null, null, null, LocalizeText('generic.alert.title'));

            if (!GetConfigurationValue<boolean>('camera.effects.enabled', true)) {
                setSelectedPictureIndex(-1);
                setMode(MODE_NONE);
            }

            return;
        }

        setCheckoutEffects(effects);
        setCheckoutZoom(zoom);
        setMode(MODE_CHECKOUT);
    };

    const processAction = (type: string) => {
        switch (type) {
            case 'close':
                closeCamera();
                return;
            case 'edit':
                if (selectedPictureIndex < 0 || !cameraRoll[selectedPictureIndex]?.draftId) return;

                if (!GetConfigurationValue<boolean>('camera.effects.enabled', true)) {
                    checkoutPictureUrl(cameraRoll[selectedPictureIndex].imageUrl);
                    return;
                }

                setMode(MODE_EDITOR);
                return;
            case 'delete':
                if (selectedPictureIndex < 0) return;

                deleteTrustedCamera(cameraRoll[selectedPictureIndex]?.draftId);
                cameraRoll[selectedPictureIndex]?.texture?.destroy?.(true);
                setCameraRoll((previous) => previous.map((picture, index) => (index === selectedPictureIndex ? null : picture)));
                setActivePictureSlotIndex(selectedPictureIndex);
                setSelectedPictureIndex(-1);
                return;
            case 'editor_cancel':
                openCamera();
                return;
        }
    };

    if (mode === MODE_NONE) return null;

    return (
        <LazyCameraWidgetContent
            availableEffects={availableEffects}
            checkoutEffects={checkoutEffects}
            checkoutZoom={checkoutZoom}
            mode={mode}
            myLevel={myLevel}
            onAction={processAction}
            onCheckout={checkoutPictureUrl}
            onChunkError={closeCamera}
            price={price}
            selectedPicture={cameraRoll[selectedPictureIndex] ?? null}
        />
    );
};
