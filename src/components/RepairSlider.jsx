import { memo, useEffect, useRef } from 'react';
import { ChevronsLeftRight } from 'lucide-react';
import TvScreenVideo from './TvScreenVideo';
import './RepairSlider.scss';

/* ---------- Transparent Realistic LCD Display Fault Overlay (Pure white strips & RGB lines over live video) ---------- */
const rnd = (seed) => {
    let s = seed;
    return () => (s = (s * 16807) % 2147483647) / 2147483647;
};

const FaultLinesOverlaySvg = memo(() => {
    const r = rnd(42);

    // Real COF / T-Con vertical fault strips over the live picture: [x, width, color, opacity]
    const strips = [
        [240, 10, '#ffffff', 0.85],
        [252, 2.5, '#ff2a85', 0.85],
        [260, 4, '#ffffff', 0.48],
        [520, 3.5, '#00f0ff', 0.78],
        [526, 2, '#ffffff', 0.65],
        [868, 20, '#ffffff', 0.92],
        [890, 5, '#e0f2fe', 0.7],
        [898, 2.5, '#22ff88', 0.9],
        [910, 9, '#ffffff', 0.56],
        [1086, 44, '#ffffff', 0.3],
        [1134, 16, '#ffffff', 0.95],
        [1152, 3.5, '#ff2fd5', 0.92],
        [1158, 2.5, '#00e5ff', 0.88],
        [1165, 8, '#ffffff', 0.74],
        [1336, 6, '#ffffff', 0.82],
        [1344, 2.5, '#ff3b3b', 0.88],
        [1442, 14, '#ffffff', 0.88],
        [1458, 3.5, '#38bdf8', 0.72],
    ];

    return (
        <svg
            viewBox="0 0 1600 900"
            preserveAspectRatio="xMidYMid slice"
            className="repair__fault-svg"
            aria-hidden="true"
        >
            <defs>
                {/* Milky backlight bleed band where LCD polarization failed */}
                <linearGradient id="rs-milk-band" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#ffffff" stopOpacity="0.14" />
                    <stop offset="0.45" stopColor="#e2f1ff" stopOpacity="0.52" />
                    <stop offset="1" stopColor="#ffffff" stopOpacity="0.82" />
                </linearGradient>
            </defs>

            {/* Subtle washed-out LCD polarization haze over right side (live video still plays clearly through!) */}
            <rect width="1600" height="900" fill="rgba(180, 215, 255, 0.14)" />

            {/* Milky vertical COF-failure light bleed columns */}
            <rect x="850" y="0" width="88" height="900" fill="url(#rs-milk-band)" opacity="0.45" />
            <rect x="1080" y="0" width="112" height="900" fill="url(#rs-milk-band)" opacity="0.56" />

            {/* Crisp Vertical White & RGB Stuck-Column Strips */}
            {strips.map(([x, w, fill, op], idx) => (
                <rect key={idx} x={x} y="0" width={w} height="900" fill={fill} opacity={op} />
            ))}

            {/* Horizontal T-Con Signal Tear / Interference Bars */}
            <rect x="0" y="236" width="1600" height="3.5" fill="#ffffff" opacity="0.58" />
            <rect x="0" y="242" width="1600" height="2" fill="#00e5ff" opacity="0.68" />
            <rect x="0" y="616" width="1600" height="4.5" fill="#ffffff" opacity="0.68" />
            <rect x="0" y="623" width="1600" height="2.5" fill="#ff2fd5" opacity="0.62" />
            <rect x="0" y="628" width="1600" height="8" fill="#020617" opacity="0.38" />

            {/* Tiny Stuck / Dead RGB Sub-Pixel Dashes */}
            {Array.from({ length: 20 }).map((_, i) => (
                <rect
                    key={i}
                    x={350 + r() * 1200}
                    y={r() * 860}
                    width={6 + r() * 18}
                    height={2 + r() * 3}
                    fill={['#ffffff', '#ff2a5f', '#22ff88', '#00e5ff'][i % 4]}
                    opacity="0.82"
                />
            ))}
        </svg>
    );
});
FaultLinesOverlaySvg.displayName = 'FaultLinesOverlaySvg';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const SWEEP_AMP = 34; // Sweeps smoothly between 16% and 84%
const SWEEP_SPEED = (Math.PI * 2) / 4600; // Full smooth cycle every 4.6s

const RepairSlider = () => {
    const tvRef = useRef(null);
    const screenRef = useRef(null);
    const laserRef = useRef(null);
    const posRef = useRef(50);
    const phaseRef = useRef(0);
    const frame = useRef(0);
    const dragging = useRef(false);
    const paused = useRef(false);
    const resumeTimer = useRef(0);

    const applyPos = (pct) => {
        const v = clamp(pct, 3, 97);
        posRef.current = v;
        tvRef.current?.style.setProperty('--pos', `${v}%`);
        laserRef.current?.setAttribute('aria-valuenow', String(Math.round(v)));
    };

    const schedulePos = (pct) => {
        const v = clamp(pct, 3, 97);
        posRef.current = v;
        if (frame.current) return;
        frame.current = requestAnimationFrame(() => {
            frame.current = 0;
            applyPos(posRef.current);
        });
    };

    const syncPhaseFromPos = () => {
        const normalized = clamp((posRef.current - 50) / SWEEP_AMP, -1, 1);
        phaseRef.current = Math.asin(normalized);
    };

    const pauseAutoBriefly = () => {
        paused.current = true;
        clearTimeout(resumeTimer.current);
        resumeTimer.current = window.setTimeout(() => {
            if (!dragging.current) {
                syncPhaseFromPos();
                paused.current = false;
            }
        }, 1600);
    };

    const fromEvent = (e) => {
        const rect = screenRef.current.getBoundingClientRect();
        schedulePos(((e.clientX - rect.left) / rect.width) * 100);
    };

    const onDown = (e) => {
        dragging.current = true;
        paused.current = true;
        clearTimeout(resumeTimer.current);
        e.currentTarget.setPointerCapture?.(e.pointerId);
        fromEvent(e);
    };

    const onMove = (e) => {
        if (dragging.current) fromEvent(e);
    };

    const onUp = () => {
        if (!dragging.current) return;
        dragging.current = false;
        pauseAutoBriefly();
    };

    const onKey = (e) => {
        if (e.key === 'ArrowLeft') schedulePos(posRef.current - 4);
        else if (e.key === 'ArrowRight') schedulePos(posRef.current + 4);
        else if (e.key === 'Home') schedulePos(3);
        else if (e.key === 'End') schedulePos(97);
        else return;
        pauseAutoBriefly();
        e.preventDefault();
    };

    // Continuous smooth back-and-forth sweep whenever visible on screen
    useEffect(() => {
        const el = tvRef.current;
        if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

        let raf = 0;
        let visible = false;
        let lastTime = 0;

        const tick = (now) => {
            if (!visible) return;
            if (!lastTime) lastTime = now;
            const dt = Math.min(50, now - lastTime);
            lastTime = now;

            if (!dragging.current && !paused.current) {
                phaseRef.current += dt * SWEEP_SPEED;
                applyPos(50 + Math.sin(phaseRef.current) * SWEEP_AMP);
            }

            raf = requestAnimationFrame(tick);
        };

        const io = new IntersectionObserver(
            ([entry]) => {
                visible = entry.isIntersecting;
                el.classList.toggle('is-visible', visible);
                cancelAnimationFrame(raf);
                if (visible) {
                    lastTime = 0;
                    raf = requestAnimationFrame(tick);
                }
            },
            { threshold: 0.15 }
        );

        io.observe(el);

        return () => {
            visible = false;
            io.disconnect();
            clearTimeout(resumeTimer.current);
            cancelAnimationFrame(raf);
            cancelAnimationFrame(frame.current);
        };
    }, []);

    return (
        <section className="repair">
            <div className="container">
                <h2 className="repair__title">White strips or display lines on your screen?</h2>
                <p className="repair__lead">
                    Drag left to right to compare. We check if it is the panel, T-Con board, or cable and confirm the exact
                    cost before starting.
                </p>

                {/* REALISTIC 4K SMART LED TV CHASSIS + FLUSH-MOUNTED METALLIC STAND */}
                <div ref={tvRef} className="repair__tv" style={{ '--pos': '50%' }}>
                    <div className="repair__chassis">
                        <div className="repair__bezel">
                            <div
                                ref={screenRef}
                                className="repair__screen"
                                onPointerDown={onDown}
                                onPointerMove={onMove}
                                onPointerUp={onUp}
                                onPointerCancel={onUp}
                            >
                                {/* SINGLE LIVE VIDEO LAYER PLAYING ACROSS BOTH LEFT & RIGHT SIDES */}
                                <div className="repair__video-base">
                                    <TvScreenVideo />
                                </div>

                                {/* CLIPPED TRANSPARENT DISPLAY FAULT OVERLAY ON RIGHT SIDE */}
                                <div className="repair__fault-overlay" aria-label="TV display with white strips and vertical lines over video">
                                    <div className="repair__scanlines" />
                                    <div className="repair__flicker-bar" />
                                    <FaultLinesOverlaySvg />
                                </div>

                                <span className="repair__chip repair__chip--after">
                                    <span className="is-full">After: restored, 1-year warranty</span>
                                    <span className="is-short">After • Restored</span>
                                </span>
                                <span className="repair__chip repair__chip--before">
                                    <span className="is-full">Before: white strips, vertical lines</span>
                                    <span className="is-short">Before • White Strips</span>
                                </span>

                                <div
                                    ref={laserRef}
                                    className="repair__laser"
                                    role="slider"
                                    tabIndex={0}
                                    aria-label="Restored and faulty TV comparison"
                                    aria-valuemin={0}
                                    aria-valuemax={100}
                                    aria-valuenow={50}
                                    onKeyDown={onKey}
                                >
                                    <span className="repair__handle">
                                        <ChevronsLeftRight size={18} />
                                    </span>
                                </div>
                                <div className="repair__glass" />
                            </div>

                            <div className="repair__chin" aria-hidden="true">
                                <span className="repair__brand-mark">SAMY 4K</span>
                                <span className="repair__power-led" />
                            </div>
                        </div>
                    </div>

                    {/* PHOTOREALISTIC METALLIC TV STAND ATTACHED FLUSH TO BOTTOM CHASSIS */}
                    <div className="repair__stand-wrap" aria-hidden="true">
                        <img
                            src="/images/tv-stand.png"
                            alt=""
                            className="repair__stand-img"
                            draggable={false}
                            decoding="async"
                        />
                        <div className="repair__stand-shadow" />
                    </div>
                </div>
            </div>
        </section>
    );
};

export default RepairSlider;