/**
 * The size the client fills, in CSS pixels.
 * The width is always the layout viewport: pinch zoom and browser zoom must scale the client, never make it narrower.
 * The height follows the visual viewport only while the on-screen keyboard is open.
 */
export const GetAppViewportSize = () =>
{
    const viewport = window.visualViewport;
    const layoutWidth = document.documentElement.clientWidth || window.innerWidth;
    const layoutHeight = window.innerHeight;
    const keyboardOpen = !!viewport && Math.abs(viewport.scale - 1) < 0.01 && layoutHeight - viewport.height - viewport.offsetTop > 80;

    return {
        width: Math.max(1, Math.round(layoutWidth)),
        height: Math.max(1, Math.round(keyboardOpen ? viewport.height : layoutHeight))
    };
};
