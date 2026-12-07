import { FC, ReactNode } from 'react';
import { LandingBackdrop } from '../../api/hotel-view/landingBackdrop';
import { useAirColourImageUrl } from '../../hooks/useAirColourImageUrl';

interface LandingBackdropViewProps {
    backdrop: LandingBackdrop;
    children?: ReactNode;
}

const backgroundImage = (url: string | undefined) => (url ? `url("${url}")` : undefined);

// The landing view scenery as AIR lays it out: the top colour fills the sky, the gradient
// spans the width above the bottom edge, and the left and right artwork sit in its corners.
// The widget grid comes between them: above the right artwork, below the left one.
export const LandingBackdropView: FC<LandingBackdropViewProps> = ({ backdrop, children }) => {
    const topUrl = useAirColourImageUrl(backdrop.topUrl);
    const gradientUrl = useAirColourImageUrl(backdrop.gradientUrl);
    const leftUrl = useAirColourImageUrl(backdrop.leftUrl);
    const rightUrl = useAirColourImageUrl(backdrop.rightUrl);

    return (
        <div className="landing-backdrop" style={{ backgroundImage: backgroundImage(topUrl) }}>
            <div className="landing-backdrop-gradient" style={{ backgroundImage: backgroundImage(gradientUrl) }} aria-hidden="true" />
            <img className="landing-backdrop-right" src={rightUrl} alt="" draggable={false} aria-hidden="true" />
            {children}
            <img className="landing-backdrop-left" src={leftUrl} alt="" draggable={false} aria-hidden="true" />
        </div>
    );
};
