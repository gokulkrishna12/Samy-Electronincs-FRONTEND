import { memo, useRef, useState } from 'react';
import {
    motion,
    useScroll,
    useTransform,
    useSpring,
    useMotionValue,
    useMotionValueEvent,
    useReducedMotion,
} from 'framer-motion';
import {
    Cpu,
    Sun,
    Home,
    ShieldCheck,
    MapPin,
    Phone,
    ChevronsDown,
} from 'lucide-react';
import './MotherboardTrustSection.scss';

const YOUTUBE_URL = 'https://www.youtube.com/@SamyElectronics';

const YoutubeSvg = ({ size = 14 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z" />
    </svg>
);

/* 6 glowing pinpoint hotspots mapped onto real tiny parts of /images/tv-motherboard.png */
const BOARD_HOTSPOTS = [
    { id: 'hs-bga', left: '42%', top: '49%' },      // Central BGA IC processor
    { id: 'hs-lvds', left: '43%', top: '20%' },     // Top gold LVDS/backlight socket
    { id: 'hs-smd', left: '20%', top: '34%' },      // Left SMD resistor & IC cluster
    { id: 'hs-cap', left: '67%', top: '23%' },      // Silver electrolytic capacitors
    { id: 'hs-hdmi', left: '34%', top: '83%' },     // Bottom shielded HDMI ports
    { id: 'hs-coil', left: '84%', top: '57%' },     // Copper inductor coils & power stage
];

/* 6 Trust Boxes arranged in 2x3 grid (1 2 / 3 4 / 5 6), launching from the real motherboard parts */
const BOXES = [
    {
        id: 'repair',
        title: 'Chip-Level Repair',
        desc: 'BGA IC rework, HDMI/USB & power board repair.',
        Icon: Cpu,
        fromX: 52,
        fromY: 88,
        range: [0.28, 0.46],
    },
    {
        id: 'backlight',
        title: 'Backlight & Panel',
        desc: 'Original LED strips & dark-screen fault fix.',
        Icon: Sun,
        fromX: -58,
        fromY: 46,
        range: [0.35, 0.53],
    },
    {
        id: 'doorstep',
        title: 'Doorstep Service',
        desc: 'Fast home inspection & pickup across Perambalur.',
        Icon: Home,
        fromX: 34,
        fromY: -12,
        range: [0.43, 0.61],
    },
    {
        id: 'warranty',
        title: '1-Yr Warranty & EMI',
        desc: '1-Year full warranty & 0% Extra Interest TV EMI.',
        Icon: ShieldCheck,
        fromX: -28,
        fromY: -28,
        range: [0.51, 0.69],
    },
    {
        id: 'youtube',
        title: 'Real TV Repairs',
        desc: 'Watch live Chinnaru bench diagnostics (8.18K+).',
        Icon: YoutubeSvg,
        fromX: 46,
        fromY: -66,
        range: [0.59, 0.77],
        type: 'youtube',
    },
    {
        id: 'showroom',
        title: 'Chinnaru Showroom',
        desc: 'Sugar Mill Main Rd, Perambalur (Dt).',
        Icon: MapPin,
        fromX: -36,
        fromY: -64,
        range: [0.67, 0.85],
        type: 'showroom',
    },
];

const TrustBox = memo(({ item, p }) => {
    const [start, end] = item.range;
    const x = useTransform(p, [start, end], [item.fromX, 0]);
    const y = useTransform(p, [start, end], [item.fromY, 0]);
    const scale = useTransform(p, [start, start + 0.06, end], [0.16, 0.68, 1]);
    const opacity = useTransform(p, [start, start + 0.07, end], [0, 1, 1]);
    const Icon = item.Icon;

    return (
        <motion.article
            className={`mb-box ${item.type ? `mb-box--${item.type}` : ''}`}
            style={{ x, y, scale, opacity }}
        >
            <div className="mb-box__head">
                <div className={`mb-box__icon ${item.type === 'youtube' ? 'is-yt' : ''}`}>
                    <Icon size={15} />
                </div>
                <h3>{item.title}</h3>
            </div>

            <p>{item.desc}</p>

            {item.type === 'youtube' && (
                <a href={YOUTUBE_URL} target="_blank" rel="noreferrer" className="mb-box__yt-btn">
                    <YoutubeSvg size={12} /> Watch YouTube
                </a>
            )}

            {item.type === 'showroom' && (
                <div className="mb-box__shop-actions">
                    <a href="tel:9600751229" className="mb-box__call-btn">
                        <Phone size={11} /> 9600751229
                    </a>
                    <div className="mb-box__alt-nums">
                        <a href="tel:9443631229">9443631229</a>
                        <span>•</span>
                        <a href="tel:6382704050">6382704050</a>
                    </div>
                </div>
            )}
        </motion.article>
    );
});

const MotherboardTrustSection = () => {
    const reduce = useReducedMotion();
    const sectionRef = useRef(null);
    const [done, setDone] = useState(reduce);

    const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] });
    const smoothP = useSpring(scrollYProgress, { stiffness: 185, damping: 28, mass: 0.25 });
    const fixedP = useMotionValue(1);
    const p = reduce ? fixedP : smoothP;

    useMotionValueEvent(scrollYProgress, 'change', (v) => {
        if (reduce) return;
        const isDone = v >= 0.86;
        setDone((prev) => (prev === isDone ? prev : isDone));
    });

    // Phase 1: Original Front LED TV zooms straight toward the viewer & disappears through the screen
    const tvFrontScale = useTransform(p, [0, 0.26], [1, 2.65]);
    const tvFrontOpacity = useTransform(p, [0, 0.14, 0.25], [1, 0.95, 0]);

    // Phase 2: Real TV Motherboard & Chip emerges from behind the display, then softens as 6 boxes land
    const boardScale = useTransform(p, [0.1, 0.3, 0.68, 0.88], [0.68, 1.08, 1.02, 0.92]);
    const boardOpacity = useTransform(p, [0.08, 0.24, 0.6, 0.86], [0, 1, 0.92, 0.18]);
    const hotspotOpacity = useTransform(p, [0.22, 0.32, 0.7, 0.84], [0, 1, 0.9, 0]);

    const skip = () => {
        const el = sectionRef.current;
        if (el) window.scrollTo({ top: el.offsetTop + el.offsetHeight, behavior: reduce ? 'auto' : 'smooth' });
    };

    return (
        <section ref={sectionRef} className={`mb-stage ${reduce ? 'is-static' : ''}`} aria-label="Why Families Trust Samy Electronics">
            <div className="mb-stage__sticky">
                <motion.div className="mb-stage__progress" style={{ scaleX: p }} aria-hidden="true" />

                <header className="mb-stage__head">
                    <h2>
                        Why Families Trust <span className="mb-stage__accent">Samy Electronics</span>
                    </h2>
                    {!done && (
                        <button type="button" className="mb-stage__skip" onClick={skip}>
                            Skip <ChevronsDown size={13} />
                        </button>
                    )}
                </header>

                <div className="mb-stage__arena">
                    {/* LAYER A: FRONT LED TV DISPLAY (ZOOMS TOWARD SCREEN & DISAPPEARS) */}
                    {!reduce && (
                        <motion.div
                            className="mb-stage__tv-front"
                            style={{ scale: tvFrontScale, opacity: tvFrontOpacity }}
                            aria-hidden="true"
                        >
                            <img src="/images/tv-front.png" alt="" draggable={false} decoding="async" />
                        </motion.div>
                    )}

                    {/* LAYER B: REAL TV MOTHERBOARD & CHIP INSIDE + 6 GLOWING TINY PART PINS */}
                    <motion.div
                        className="mb-stage__board"
                        style={{ scale: boardScale, opacity: boardOpacity }}
                        aria-hidden="true"
                    >
                        <img src="/images/tv-motherboard.png" alt="" draggable={false} decoding="async" />
                        <motion.div className="mb-stage__hotspots" style={{ opacity: hotspotOpacity }}>
                            {BOARD_HOTSPOTS.map((spot) => (
                                <span
                                    key={spot.id}
                                    className="mb-stage__pin"
                                    style={{ left: spot.left, top: spot.top }}
                                />
                            ))}
                        </motion.div>
                    </motion.div>

                    {/* LAYER C: 6 TRUST BOXES IN 2x3 DOUBLE GRID (1 2 / 3 4 / 5 6) */}
                    <div className="mb-stage__grid">
                        {BOXES.map((item) => (
                            <TrustBox key={item.id} item={item} p={p} />
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
};

export default MotherboardTrustSection;