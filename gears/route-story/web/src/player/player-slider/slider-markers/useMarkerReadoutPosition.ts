import { RefObject, useEffect, useRef } from "react";

export const useMarkerReadoutPosition = (
    anchorRef: RefObject<HTMLDivElement | null>,
    panelRef: RefObject<HTMLDivElement | null>,
    position: number | undefined,
) => {
    const requestPosition = useRef<(() => void) | null>(null);
    const visible = position !== undefined;

    useEffect(() => {
        const anchor = anchorRef.current;
        const lane = anchor?.parentElement;
        const panel = panelRef.current;
        if (!visible || !anchor || !lane || !panel) {
            return;
        }

        let frame: number | undefined;
        let intersects = false;
        const updatePosition = () => {
            frame = undefined;
            const marker = anchor.getBoundingClientRect();
            const track = lane.getBoundingClientRect();
            const left = Math.max(0, track.left);
            const right = Math.min(document.documentElement.clientWidth, track.right);
            if (!intersects || right <= left) {
                panel.style.visibility = "hidden";
                return;
            }
            panel.style.setProperty("--readout-top", `${marker.top}px`);
            panel.style.setProperty("--readout-offset", `${marker.left - left + 1}px`);
            panel.style.setProperty("--readout-track-left", `${left}px`);
            panel.style.setProperty("--readout-track-width", `${right - left}px`);
            panel.style.visibility = "visible";
        };
        const schedulePosition = () => {
            frame ??= requestAnimationFrame(updatePosition);
        };
        requestPosition.current = schedulePosition;

        const intersectionObserver = new IntersectionObserver(([entry]) => {
            intersects = entry.isIntersecting;
            schedulePosition();
        });
        intersectionObserver.observe(anchor.lastElementChild ?? anchor);

        const resizeObserver = new ResizeObserver(schedulePosition);
        for (let element: HTMLElement | null = lane; element && element !== document.body; element = element.parentElement) {
            resizeObserver.observe(element);
        }
        window.addEventListener("resize", schedulePosition);
        window.addEventListener("scroll", schedulePosition, true);

        return () => {
            requestPosition.current = null;
            if (frame !== undefined) {
                cancelAnimationFrame(frame);
            }
            intersectionObserver.disconnect();
            resizeObserver.disconnect();
            window.removeEventListener("resize", schedulePosition);
            window.removeEventListener("scroll", schedulePosition, true);
        };
    }, [anchorRef, panelRef, visible]);

    useEffect(() => {
        requestPosition.current?.();
    }, [position]);
};
