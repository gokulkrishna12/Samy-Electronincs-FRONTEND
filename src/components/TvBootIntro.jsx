import { useEffect, useRef, useState } from 'react';
import './TvBootIntro.scss';

let hasBootedThisLoad = false;

const TvBootIntro = () => {
    const [phase, setPhase] = useState(() => {
        if (typeof window === 'undefined') return 'done';
        if (hasBootedThisLoad) return 'done';
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return 'done';
        return 'booting';
    });
    const [bgError, setBgError] = useState(false);
    const [standError, setStandError] = useState(false);
    const timersRef = useRef([]);

    const clearAllTimers = () => {
        timersRef.current.forEach((id) => window.clearTimeout(id));
        timersRef.current = [];
    };

    useEffect(() => {
        if (phase === 'done') return undefined;

        hasBootedThisLoad = true;
        const body = document.body;

        // Lock scroll & prime Navbar + Hero + Owner Card off-stage
        body.classList.add('tv-boot-active');
        body.classList.remove('tv-boot-reveal');

        // 2.25s -> TV zooms forward into screen & triggers synced Navbar slide + Owner pop-up
        const revealTimer = window.setTimeout(() => {
            setPhase('revealing');
            body.classList.remove('tv-boot-active');
            body.classList.add('tv-boot-reveal');
        }, 2250);

        // 4.05s -> Unmount boot overlay cleanly after Navbar + Owner card finish settling
        const doneTimer = window.setTimeout(() => {
            setPhase('done');
            body.classList.remove('tv-boot-reveal');
        }, 4050);

        timersRef.current = [revealTimer, doneTimer];

        return () => {
            clearAllTimers();
            body.classList.remove('tv-boot-active', 'tv-boot-reveal');
        };
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    // Tap/click anywhere to skip into the site immediately
    const skipNow = () => {
        if (phase !== 'booting') return;
        clearAllTimers();
        document.body.classList.remove('tv-boot-active');
        document.body.classList.add('tv-boot-reveal');
        setPhase('revealing');

        const doneTimer = window.setTimeout(() => {
            document.body.classList.remove('tv-boot-reveal');
            setPhase('done');
        }, 1750);
        timersRef.current = [doneTimer];
    };

    if (phase === 'done') return null;

    return (
        <div
            className={`tv-boot ${phase === 'revealing' ? 'is-revealing' : ''}`}
            onClick={skipNow}
            role="presentation"
        >
            {/* Ambient White + Blue + Green Wall Backlight Behind the TV */}
            <div className="tv-boot__ambient" aria-hidden="true" />

            {/* FULL REALISTIC 4K SMART LED TV HARDWARE UNIT */}
            <div className="tv-boot__unit">
                <div className="tv-boot__chassis">
                    <div className="tv-boot__bezel">
                        <div className="tv-boot__screen">
                            {/* 1. Colorful White + Blue + Green 4K Display Panel Power-On */}
                            <div className="tv-boot__wallpaper" aria-hidden="true">
                                {!bgError && (
                                    <img
                                        src="/images/tv-boot-bg.png"
                                        alt=""
                                        className="tv-boot__wallpaper-img"
                                        draggable={false}
                                        onError={() => setBgError(true)}
                                    />
                                )}
                                <div className="tv-boot__color-wash" />
                            </div>

                            {/* 2. TV Power-On Center Horizontal Light Beam */}
                            <div className="tv-boot__beam" aria-hidden="true" />

                            {/* 3. Authentic Smart TV Brand Name with Left-to-Right Light Chase */}
                            <div className="tv-boot__brand-stage">
                                <div className="tv-boot__title-wrap">
                                    <h1 className="tv-boot__title">
                                        Samy <span>Electronics</span>
                                    </h1>
                                    <span className="tv-boot__chase-flare" aria-hidden="true" />
                                </div>

                                <p className="tv-boot__sub">CHINNARU • 4K SMART TV &amp; SERVICE</p>

                                <div className="tv-boot__bar" aria-hidden="true">
                                    <span />
                                </div>
                            </div>

                            {/* Subtle Glossy Glass Reflection Across the TV Screen */}
                            <div className="tv-boot__glass" aria-hidden="true" />
                        </div>

                        {/* Bottom Metallic TV Chin + Standby Red -> Active Emerald Green LED */}
                        <div className="tv-boot__chin" aria-hidden="true">
                            <span className="tv-boot__chin-mark">4K UHD • LED</span>
                            <span className="tv-boot__led" />
                        </div>
                    </div>
                </div>

                {/* Flush-Mounted Realistic Metallic TV Pedestal Stand */}
                {!standError && (
                    <div className="tv-boot__stand-wrap" aria-hidden="true">
                        <img
                            src="/images/tv-stand.png"
                            alt=""
                            className="tv-boot__stand-img"
                            draggable={false}
                            onError={() => setStandError(true)}
                        />
                        <div className="tv-boot__stand-shadow" />
                    </div>
                )}
            </div>
        </div>
    );
};

export default TvBootIntro;