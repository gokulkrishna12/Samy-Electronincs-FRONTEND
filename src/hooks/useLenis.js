import { useEffect } from 'react';
import Lenis from 'lenis';

// Buttery inertia scrolling for mouse wheel / trackpad.
// Touch screens keep native scrolling (already smooth, and best for battery).
export default function useLenis() {
    useEffect(() => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

        const lenis = new Lenis({
            duration: 1.1,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            smoothWheel: true,
            syncTouch: false,
            // let modals, chat and any scrollable box scroll on their own
            prevent: (node) =>
                node.closest?.('[data-lenis-prevent], .auth-modal-backdrop, .booking-backdrop, .samy-ai') ?? false,
        });
        window.__lenis = lenis;

        let id;
        const raf = (time) => {
            lenis.raf(time);
            id = requestAnimationFrame(raf);
        };
        id = requestAnimationFrame(raf);

        return () => {
            cancelAnimationFrame(id);
            lenis.destroy();
            delete window.__lenis;
        };
    }, []);
}

export const scrollToY = (top, reduce = false) => {
    if (window.__lenis) window.__lenis.scrollTo(top, { duration: 1.4 });
    else window.scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' });
};
