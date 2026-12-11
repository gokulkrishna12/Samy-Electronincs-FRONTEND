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

/* Exact thresholds so clicking any dot lands on that exact box and keeps that dot active */
const STEP_THRESHOLDS = [0, 0.53, 0.6, 0.67, 0.74, 0.81];

/* 6 real physical parts on /images/tv-motherboard.png -> 6 Trust Boxes in 2x3 grid */
const BOXES = [
    {
        id: 'repair',
        title: 'Chip-Level Repair',
        desc: 'BGA IC rework, HDMI/USB & power board repair.',
        Icon: Cpu,
        // Launches straight out of the central BGA processor IC
        spot: { left: '42%', top: '49%' },
        beamPath: 'M445 296 L365 215 L250 100',
        fromX: '36%',
        fromY: '95%',
        range: [0.36, 0.48],
        targetP: 0.48,
    },
    {
        id: 'backlight',
        title: 'Backlight & Panel',
        desc: 'Original LED strips & dark-screen fault fix.',
        Icon: Sun,
        // Launches straight out of the top gold LVDS / backlight connector
        spot: { left: '44%', top: '20%' },
        beamPath: 'M460 186 L610 186 L750 100',
        fromX: '-58%',
        fromY: '18%',
        range: [0.43, 0.55],
        targetP: 0.55,
    },
    {
        id: 'doorstep',
        title: 'Doorstep Service',
        desc: 'Fast home inspection & pickup across Perambalur.',
        Icon: Home,
        // Launches straight out of the left SMD resistor bank
        spot: { left: '21%', top: '36%' },
        beamPath: 'M303 247 L280 274 L250 300',
        fromX: '-8%',
        fromY: '-36%',
        range: [0.5, 0.62],
        targetP: 0.62,
    },
    {
        id: 'warranty',
        title: '1-Yr Warranty & EMI',
        desc: '1-Year full warranty & 0% Extra Interest TV EMI.',
        Icon: ShieldCheck,
        // Launches straight out of the top-right silver electrolytic capacitors
        spot: { left: '68%', top: '24%' },
        beamPath: 'M622 201 L690 250 L750 300',
        fromX: '-16%',
        fromY: '-68%',
        range: [0.57, 0.69],
        targetP: 0.69,
    },
    {
        id: 'youtube',
        title: 'Real TV Repairs',
        desc: 'Watch live Chinnaru bench diagnostics (8.18K+).',
        Icon: YoutubeSvg,
        // Launches straight out of the bottom shielded HDMI / signal ports
        spot: { left: '30%', top: '82%' },
        beamPath: 'M364 422 L310 465 L250 500',
        fromX: '14%',
        fromY: '-10%',
        range: [0.64, 0.76],
        targetP: 0.76,
        type: 'youtube',
    },
    {
        id: 'showroom',
        title: 'Chinnaru Showroom',
        desc: 'Sugar Mill Main Rd, Perambalur (Dt).',
        Icon: MapPin,
        // Launches straight out of the right power transformer & copper coils
        spot: { left: '80%', top: '52%' },
        beamPath: 'M704 308 L750 400 L750 500',
        fromX: '10%',
        fromY: '-82%',
        range: [0.71, 0.83],
        targetP: 0.9,
        type: 'showroom',
    },
];

/* Animated PCB copper energy beam connecting each real board part to its emerging box */
const CircuitBeam = memo(({ item, p }) => {
    const [start, end] = item.range;
    const beamStart = Math.max(0.28, start - 0.045);
    const pathLength = useTransform(p, [beamStart, start + 0.05], [0, 1]);
    const opacity = useTransform(p, [beamStart, start + 0.03, end + 0.05, end + 0.14], [0, 0.95, 0.75, 0]);

    return (
        <motion.path
            d={item.beamPath}
            fill="none"
            stroke="url(#mb-beam-grad)"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ pathLength, opacity }}
        />
    );
});

const TrustBox = memo(({ item, p }) => {
    const [start, end] = item.range;
    const x = useTransform(p, [start, end], [item.fromX, '0%']);
    const y = useTransform(p, [start, end], [item.fromY, '0%']);
    const scale = useTransform(p, [start, start + 0.05, end], [0.08, 0.65, 1]);
    const rotateX = useTransform(p, [start, end], [24, 0]);
    const opacity = useTransform(p, [start, start + 0.04, end], [0, 1, 1]);
    const Icon = item.Icon;

    return (
        <motion.article
            className={`mb-box ${item.type ? `mb-box--${item.type}` : ''}`}
            style={{ x, y, scale, rotateX, opacity }}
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
    const [activeIdx, setActiveIdx] = useState(reduce ? BOXES.length - 1 : 0);

    const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] });
    const smoothP = useSpring(scrollYProgress, { stiffness: 175, damping: 28, mass: 0.25 });
    const fixedP = useMotionValue(1);
    const p = reduce ? fixedP : smoothP;

    useMotionValueEvent(scrollYProgress, 'change', (v) => {
        if (reduce) return;

        const isDone = v >= 0.84;
        setDone((prev) => (prev === isDone ? prev : isDone));

        let idx = 0;
        for (let i = 0; i < STEP_THRESHOLDS.length; i += 1) {
            if (v >= STEP_THRESHOLDS[i]) idx = i;
        }
        setActiveIdx((prev) => (prev === idx ? prev : idx));
    });

    /* ---------- STAGE 1: Realistic 4K TV Mould + Stand Opens Up ---------- */
    const tvGlassRotateX = useTransform(p, [0.01, 0.2], [0, 32]);
    const tvGlassY = useTransform(p, [0.01, 0.2], ['0%', '-34%']);
    const tvGlassScale = useTransform(p, [0.01, 0.2], [1, 1.38]);
    const tvGlassOpacity = useTransform(p, [0.02, 0.13, 0.2], [1, 0.9, 0]);

    const tvStandY = useTransform(p, [0.01, 0.16], ['0%', '135%']);
    const tvStandOpacity = useTransform(p, [0.01, 0.14], [1, 0]);

    /* ---------- STAGE 2: Real LED Backlight Lights Split Left & Right ---------- */
    const ledWrapOpacity = useTransform(p, [0.09, 0.17, 0.31, 0.37], [0, 1, 0.95, 0]);
    const ledLeftX = useTransform(p, [0.16, 0.36], ['0%', '-62%']);
    const ledLeftRotateY = useTransform(p, [0.16, 0.36], [0, 26]);
    const ledRightX = useTransform(p, [0.16, 0.36], ['0%', '62%']);
    const ledRightRotateY = useTransform(p, [0.16, 0.36], [0, -26]);
    const ledSeamFlash = useTransform(p, [0.14, 0.22, 0.32], [0, 1, 0]);

    /* ---------- STAGE 3: Real Emerald-Green Motherboard Zoom + Energy Pins ---------- */
    const boardScale = useTransform(p, [0.16, 0.35, 0.72, 0.88], [0.7, 1.1, 1.04, 0.94]);
    const boardRotateX = useTransform(p, [0.16, 0.35], [18, 0]);
    const boardOpacity = useTransform(p, [0.15, 0.3, 0.66, 0.86], [0, 1, 0.92, 0.2]);
    const hotspotOpacity = useTransform(p, [0.28, 0.36, 0.76, 0.86], [0, 1, 0.95, 0]);

    const jumpToBox = (targetP) => {
        const el = sectionRef.current;
        if (!el) return;
        const scrollable = Math.max(0, el.offsetHeight - window.innerHeight);
        window.scrollTo({
            top: el.offsetTop + targetP * scrollable,
            behavior: reduce ? 'auto' : 'smooth',
        });
    };

    const skip = () => {
        const el = sectionRef.current;
        if (el) window.scrollTo({ top: el.offsetTop + el.offsetHeight, behavior: reduce ? 'auto' : 'smooth' });
    };

    return (
        <section
            ref={sectionRef}
            className={`mb-stage ${reduce ? 'is-static' : ''}`}
            aria-label="Why Families Trust Samy Electronics"
        >
            <div className="mb-stage__sticky">
                <motion.div className="mb-stage__progress" style={{ scaleX: p }} aria-hidden="true" />

                <header className="mb-stage__head">
                    <div className="mb-stage__title-group">
                        <h2>
                            Why Families Trust <span className="mb-stage__accent">Samy Electronics</span>
                        </h2>

                        <div className="mb-stage__dots" aria-label="Scroll progress steps">
                            {BOXES.map((box, idx) => (
                                <button
                                    key={box.id}
                                    type="button"
                                    className={idx === activeIdx ? 'is-on' : ''}
                                    onClick={() => jumpToBox(box.targetP)}
                                    aria-label={box.title}
                                />
                            ))}
                        </div>
                    </div>

                    {!done && (
                        <button type="button" className="mb-stage__skip" onClick={skip}>
                            Skip <ChevronsDown size={13} />
                        </button>
                    )}
                </header>

                <div className="mb-stage__arena">
                    {/* STAGE 1: COMPLETE REALISTIC 4K TV MOULD + METALLIC PEDESTAL STAND */}
                    {!reduce && (
                        <div className="mb-stage__tv-unit" aria-hidden="true">
                            <motion.div
                                className="mb-stage__tv-shell"
                                style={{
                                    rotateX: tvGlassRotateX,
                                    y: tvGlassY,
                                    scale: tvGlassScale,
                                    opacity: tvGlassOpacity,
                                }}
                            >
                                <div className="mb-stage__tv-chassis">
                                    <div className="mb-stage__tv-bezel">
                                        <div className="mb-stage__tv-screen">
                                            <img
                                                src="/images/tv-boot-bg.png"
                                                alt=""
                                                className="mb-stage__tv-display-img"
                                                draggable={false}
                                                decoding="async"
                                            />
                                            <div className="mb-stage__tv-glass-sheen" />
                                        </div>
                                        <div className="mb-stage__tv-chin">
                                            <span className="mb-stage__tv-brand">SAMY 4K UHD</span>
                                            <span className="mb-stage__tv-led" />
                                        </div>
                                    </div>
                                </div>
                            </motion.div>

                            <motion.div
                                className="mb-stage__tv-stand"
                                style={{ y: tvStandY, opacity: tvStandOpacity }}
                            >
                                <img
                                    src="/images/tv-stand.png"
                                    alt=""
                                    className="mb-stage__tv-stand-img"
                                    draggable={false}
                                    decoding="async"
                                />
                                <div className="mb-stage__tv-stand-shadow" />
                            </motion.div>
                        </div>
                    )}

                    {/* STAGE 2: REAL LED BACKLIGHT LIGHTS SPLITTING LEFT & RIGHT */}
                    {!reduce && (
                        <motion.div
                            className="mb-stage__led-split"
                            style={{ opacity: ledWrapOpacity }}
                            aria-hidden="true"
                        >
                            <motion.div
                                className="mb-stage__led-half mb-stage__led-half--left"
                                style={{ x: ledLeftX, rotateY: ledLeftRotateY }}
                            >
                                <img src="/images/tv-led.png" alt="" draggable={false} decoding="async" />
                            </motion.div>
                            <motion.div
                                className="mb-stage__led-half mb-stage__led-half--right"
                                style={{ x: ledRightX, rotateY: ledRightRotateY }}
                            >
                                <img src="/images/tv-led.png" alt="" draggable={false} decoding="async" />
                            </motion.div>
                            <motion.div className="mb-stage__led-seam" style={{ opacity: ledSeamFlash }} />
                        </motion.div>
                    )}

                    {/* STAGE 3: REAL TV MOTHERBOARD + 6 LIVE COMPONENT ENERGY PINS */}
                    <motion.div
                        className="mb-stage__board"
                        style={{ scale: boardScale, rotateX: boardRotateX, opacity: boardOpacity }}
                        aria-hidden="true"
                    >
                        <img src="/images/tv-motherboard.png" alt="" draggable={false} decoding="async" />
                        <motion.div className="mb-stage__hotspots" style={{ opacity: hotspotOpacity }}>
                            {BOXES.map((box) => (
                                <span
                                    key={box.id}
                                    className="mb-stage__pin"
                                    style={{ left: box.spot.left, top: box.spot.top }}
                                />
                            ))}
                        </motion.div>
                    </motion.div>

                    {/* STAGE 4A: ANIMATED PCB CIRCUIT ENERGY BEAMS FROM EACH COMPONENT TO ITS BOX */}
                    {!reduce && (
                        <svg
                            viewBox="0 0 1000 600"
                            preserveAspectRatio="none"
                            className="mb-stage__beams"
                            aria-hidden="true"
                        >
                            <defs>
                                <linearGradient id="mb-beam-grad" x1="0" y1="0" x2="1" y2="1">
                                    <stop offset="0%" stopColor="#22C55E" />
                                    <stop offset="55%" stopColor="#007BFF" />
                                    <stop offset="100%" stopColor="#38BDF8" />
                                </linearGradient>
                            </defs>
                            {BOXES.map((box) => (
                                <CircuitBeam key={box.id} item={box} p={p} />
                            ))}
                        </svg>
                    )}

                    {/* STAGE 4B: 6 TRUST BOXES BURSTING OUT OF EACH MOTHERBOARD PART INTO 2x3 GRID */}
                    <div className="mb-stage__grid">
                        {BOXES.map((item) => (
                            <TrustBox key={item.id} item={item} p={p} />
                        ))}
                    </div>
                </div>

                {/* Desktop right-side vertical step dots rail */}
                <nav className="mb-stage__rail" aria-label="Jump to trust pillar">
                    {BOXES.map((box, idx) => (
                        <button
                            key={box.id}
                            type="button"
                            className={idx === activeIdx ? 'is-on' : ''}
                            onClick={() => jumpToBox(box.targetP)}
                            aria-label={box.title}
                            title={box.title}
                        />
                    ))}
                </nav>
            </div>
        </section>
    );
};

export default MotherboardTrustSection;