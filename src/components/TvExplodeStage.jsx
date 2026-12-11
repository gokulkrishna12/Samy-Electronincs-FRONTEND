import { memo, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    motion,
    useScroll,
    useTransform,
    useMotionValue,
    useSpring,
    useMotionValueEvent,
    useReducedMotion,
} from 'framer-motion';
import { ShoppingBag, ChevronsDown } from 'lucide-react';
import TvScreenVideo from './TvScreenVideo';
import './TvExplodeStage.scss';

const PHASE_STARTS = [0, 0.12, 0.3, 0.46, 0.62, 0.8];
const PHASE_MID = [0.05, 0.21, 0.38, 0.54, 0.71, 0.93];

const PHASES = [
    {
        title: 'It looks fine from the front.',
        text: 'Scroll down. This is what we open up when your TV stops working.',
    },
    {
        title: 'Mainboard and BGA chip',
        text: 'Stuck on logo, no picture, or dead HDMI/USB? We repair the exact BGA chip instead of throwing the board away.',
        tags: ['Chip-level repair', 'HDMI / USB'],
    },
    {
        title: 'Power board and T-Con board',
        text: 'Dead TV, clicking sound, or lines on screen? We rebuild the power supply and fix the T-Con board.',
        tags: ['Power supply', 'T-Con'],
    },
    {
        title: 'Backlight strips and panel',
        text: 'Sound works but screen is dark? Burnt LED strips. We replace them and tune brightness evenly.',
        tags: ['LED strips', 'Panel service'],
    },
    {
        title: 'Heat, reball, test',
        text: 'Every chip repair is bench-tested before the board goes back into your TV.',
        tags: ['Bench tested'],
    },
    {
        title: 'Restored, with 1-year warranty.',
        text: 'Doorstep home service in Chinnaru, Perambalur and nearby villages.',
        cta: true,
    },
];

const BackCoverArt = memo(() => (
    <img
        src="/images/tv-back.png"
        alt=""
        className="tvx-img tvx-img--back"
        draggable={false}
        decoding="async"
    />
));

const MainboardArt = memo(({ beam }) => (
    <div className={`tvx-main ${beam ? 'is-beam' : ''}`}>
        <img
            src="/images/tv-motherboard.png"
            alt=""
            className="tvx-img"
            draggable={false}
            decoding="async"
        />
        <span className="tvx-main__glow" />
        <span className="tvx-main__ring tvx-main__ring--a" />
        <span className="tvx-main__ring tvx-main__ring--b" />
        <span className="tvx-main__scan" />
        <span className="tvx-main__beam" />
    </div>
));

const PowerArt = memo(() => (
    <img
        src="/images/tv-power.png"
        alt=""
        className="tvx-img"
        draggable={false}
        decoding="async"
    />
));

const TconArt = memo(() => (
    <img
        src="/images/tv-tcon.png"
        alt=""
        className="tvx-img"
        draggable={false}
        decoding="async"
    />
));

const LedArt = memo(() => (
    <img
        src="/images/tv-led.png"
        alt=""
        className="tvx-img tvx-img--led"
        draggable={false}
        decoding="async"
    />
));

const GuideArt = memo(() => <div className="tvx-guide" aria-hidden="true" />);

const PanelArt = memo(({ k }) => {
    const mediaOpacity = useTransform(k, [0, 1], [1, 0.56]);
    return (
        <div className="tvx-panel">
            <motion.div className="tvx-panel__media" style={{ opacity: mediaOpacity }}>
                <TvScreenVideo />
            </motion.div>
            <div className="tvx-panel__shine" />
        </div>
    );
});

const BezelArt = memo(() => (
    <svg viewBox="0 0 640 360" aria-hidden="true">
        <defs>
            <linearGradient id="tx-bezel-metal" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#475569" />
                <stop offset="0.35" stopColor="#111827" />
                <stop offset="0.75" stopColor="#090e1a" />
                <stop offset="1" stopColor="#334155" />
            </linearGradient>
        </defs>
        <path
            fillRule="evenodd"
            fill="url(#tx-bezel-metal)"
            stroke="#94a3b8"
            strokeOpacity="0.55"
            strokeWidth="2"
            d="M16 2 H624 A14 14 0 0 1 638 16 V344 A14 14 0 0 1 624 358 H16 A14 14 0 0 1 2 344 V16 A14 14 0 0 1 16 2 Z M16 12 H624 A4 4 0 0 1 628 16 V340 A4 4 0 0 1 624 344 H16 A4 4 0 0 1 12 340 V16 A4 4 0 0 1 16 12 Z"
        />
        <circle cx="602" cy="351" r="2.8" fill="#22d3ee" />
    </svg>
));

// Balanced 3D explode coordinates so no layer ever hits the Navbar or bottom card on laptop or mobile
const PART_DEFS = [
    { id: 'back', label: 'Back cover', w: 640, h: 360, cx: 0, cy: 0, tx: 0, ty: -18, tz: -320, z0: 0, start: 0.12, phases: [], Art: BackCoverArt },
    { id: 'main', label: 'Mainboard & BGA IC', w: 256, h: 170, cx: -146, cy: 36, tx: -290, ty: 94, tz: -205, z0: 1, start: 0.13, phases: [1, 4], Art: MainboardArt },
    { id: 'power', label: 'SMPS Power board', w: 225, h: 150, cx: 156, cy: -34, tx: 274, ty: -116, tz: -175, z0: 1, start: 0.3, phases: [2], Art: PowerArt },
    { id: 'tcon', label: 'T-Con board', w: 220, h: 94, cx: 10, cy: 126, tx: 16, ty: 196, tz: -140, z0: 1, start: 0.33, phases: [2], Art: TconArt },
    { id: 'led', label: 'LED backlight', w: 640, h: 360, cx: 0, cy: 0, tx: 0, ty: 0, tz: -85, z0: 2, start: 0.46, phases: [3], Art: LedArt },
    { id: 'guide', label: 'Optical diffuser', w: 628, h: 348, cx: 0, cy: 0, tx: 0, ty: 0, tz: -18, z0: 3, start: 0.48, phases: [3], Art: GuideArt },
    { id: 'panel', label: '4K LCD panel', w: 640, h: 360, cx: 0, cy: 0, tx: 0, ty: 8, tz: 78, z0: 4, start: 0.5, phases: [3], Art: PanelArt },
    { id: 'bezel', label: 'Front bezel', w: 640, h: 360, cx: 0, cy: 0, tx: 0, ty: 14, tz: 178, z0: 5, start: 0.52, phases: [], Art: BezelArt },
];

const Part = memo(({ def, p, spreadX, spreadY, spreadZ, active, beam }) => {
    const { w, h, cx, cy, tx, ty, tz, z0, start, Art, label } = def;
    const k = useTransform(p, [start, start + 0.18, 0.8, 0.94], [0, 1, 1, 0]);
    const x = useTransform(k, [0, 1], [cx, cx + (tx - cx) * spreadX]);
    const y = useTransform(k, [0, 1], [cy, cy + (ty - cy) * spreadY]);
    const z = useTransform(k, [0, 1], [z0, z0 + tz * spreadZ]);
    const tagOpacity = useTransform(k, [0.7, 1], [0, 1]);

    return (
        <motion.div
            className={`tvx-part tvx-part--${def.id} ${active ? 'is-active' : ''}`}
            style={{ width: w, height: h, marginLeft: -w / 2, marginTop: -h / 2, x, y, z }}
        >
            <Art k={k} beam={beam} />
            <motion.span className="tvx-part__tag" style={{ opacity: tagOpacity }}>
                {label}
            </motion.span>
        </motion.div>
    );
});

const TvExplodeStage = () => {
    const reduce = useReducedMotion();
    const sectionRef = useRef(null);
    const viewRef = useRef(null);
    const [phase, setPhase] = useState(reduce ? 3 : 0);
    const [fit, setFit] = useState({ scale: 0.55, narrow: false });

    const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] });
    const smoothScroll = useSpring(scrollYProgress, { stiffness: 180, damping: 28, mass: 0.25 });
    const fixed = useMotionValue(0.54);
    const p = reduce ? fixed : smoothScroll;

    useMotionValueEvent(scrollYProgress, 'change', (v) => {
        if (reduce) return;
        let idx = 0;
        for (let i = 0; i < PHASE_STARTS.length; i += 1) {
            if (v >= PHASE_STARTS[i]) idx = i;
        }
        setPhase((prev) => (prev === idx ? prev : idx));
    });

    // Strict 3D bounding-box fit: guarantees zero Navbar/Card collision on every laptop & phone size
    useEffect(() => {
        const measure = () => {
            const el = viewRef.current;
            if (!el) return;
            const narrow = window.innerWidth < 768;
            const byWidth = (el.clientWidth - (narrow ? 16 : 96)) / (narrow ? 740 : 1140);
            const byHeight = (el.clientHeight - 20) / (narrow ? 540 : 680);
            const maxScale = narrow ? 0.68 : 0.84;
            setFit({ scale: Math.max(0.32, Math.min(maxScale, byWidth, byHeight)), narrow });
        };
        measure();
        window.addEventListener('resize', measure);
        return () => window.removeEventListener('resize', measure);
    }, []);

    const rotateY = useTransform(p, [0, 0.12, 0.5, 0.8, 0.94, 1], [-8, -14, -40, -44, -8, -8]);
    const rotateX = useTransform(p, [0, 0.12, 0.5, 0.8, 0.94, 1], [4, 7, 14, 16, 4, 4]);
    const flash = useTransform(p, [0.88, 0.93, 1], [0, 0.75, 0]);
    const restoredGlow = useTransform(p, [0.9, 0.96], [0, 1]);

    const jump = (i) => {
        const el = sectionRef.current;
        if (!el) return;
        const top = el.offsetTop + PHASE_MID[i] * (el.offsetHeight - window.innerHeight);
        window.scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' });
    };

    const skip = () => {
        const el = sectionRef.current;
        if (el) window.scrollTo({ top: el.offsetTop + el.offsetHeight, behavior: reduce ? 'auto' : 'smooth' });
    };

    const spreadX = fit.narrow ? 0.52 : 0.94;
    const spreadY = fit.narrow ? 0.88 : 0.92;
    const spreadZ = fit.narrow ? 0.92 : 0.96;
    const info = PHASES[phase];

    return (
        <section ref={sectionRef} className={`tvx ${reduce ? 'is-static' : ''}`} aria-label="Inside your TV, part by part">
            <div className="tvx__sticky">
                <div className="tvx__floor" aria-hidden="true" />
                <motion.div className="tvx__progress" style={{ scaleX: p }} aria-hidden="true" />

                <header className="tvx__head">
                    <h2>Every part we fix, one scroll at a time</h2>
                    {phase < PHASES.length - 1 && (
                        <button type="button" className="tvx__skip" onClick={skip}>
                            Skip <ChevronsDown size={14} />
                        </button>
                    )}
                </header>

                <div ref={viewRef} className="tvx__view">
                    <div className="tvx__scale" style={{ transform: `scale(${fit.scale})` }}>
                        <motion.div className="tvx__scene" style={{ rotateX, rotateY }}>
                            {PART_DEFS.map((def) => (
                                <Part
                                    key={def.id}
                                    def={def}
                                    p={p}
                                    spreadX={spreadX}
                                    spreadY={spreadY}
                                    spreadZ={spreadZ}
                                    active={def.phases.includes(phase)}
                                    beam={def.id === 'main' && phase === 4}
                                />
                            ))}
                            <motion.div className="tvx__restored" style={{ opacity: restoredGlow }} aria-hidden="true" />
                        </motion.div>
                    </div>
                    <motion.div className="tvx__flash" style={{ opacity: flash }} aria-hidden="true" />
                </div>

                <div className="tvx__card-wrap">
                    <div className="tvx__card" aria-live="polite" key={phase}>
                        <div className="tvx__dots" aria-label="Scroll progress steps">
                            {PHASES.map((ph, i) => (
                                <button
                                    key={ph.title}
                                    type="button"
                                    className={i === phase ? 'is-on' : ''}
                                    onClick={() => jump(i)}
                                    aria-label={ph.title}
                                />
                            ))}
                        </div>
                        <h3>{info.title}</h3>
                        <p>{info.text}</p>
                        {info.tags && (
                            <ul className="tvx__tags">
                                {info.tags.map((t) => (
                                    <li key={t}>{t}</li>
                                ))}
                            </ul>
                        )}
                        {info.cta && (
                            <div className="tvx__cta">
                                <Link to="/products" className="btn-cta">
                                    <ShoppingBag size={14} /> Shop TVs
                                </Link>
                            </div>
                        )}
                    </div>
                </div>

                <nav className="tvx__rail" aria-label="Jump to a part">
                    {PHASES.map((ph, i) => (
                        <button
                            key={ph.title}
                            type="button"
                            className={i === phase ? 'is-on' : ''}
                            onClick={() => jump(i)}
                            aria-label={ph.title}
                            title={ph.title}
                        />
                    ))}
                </nav>
            </div>
        </section>
    );
};

export default TvExplodeStage;