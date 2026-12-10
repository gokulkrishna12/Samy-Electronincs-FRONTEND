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
    const [logoError, setLogoError] = useState(false);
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

        // 1.85s -> Smoothly fade TV splash & start slow Navbar slide + Owner pop-up
        const revealTimer = window.setTimeout(() => {
            setPhase('revealing');
            body.classList.remove('tv-boot-active');
            body.classList.add('tv-boot-reveal');
        }, 1850);

        // 3.65s -> Unmount overlay ONLY after Navbar + Owner pop-up fully finish
        const doneTimer = window.setTimeout(() => {
            setPhase('done');
            body.classList.remove('tv-boot-reveal');
        }, 3650);

        timersRef.current = [revealTimer, doneTimer];

        return () => {
            clearAllTimers();
            body.classList.remove('tv-boot-active', 'tv-boot-reveal');
        };
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    // Tap anywhere to skip splash smoothly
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
            <div className="tv-boot__beam" aria-hidden="true" />
            <div className="tv-boot__glow" aria-hidden="true" />

            <div className="tv-boot__brand">
                {!logoError && (
                    <img
                        src="/logo.png"
                        alt="Samy Electronics"
                        className="tv-boot__logo"
                        onError={() => setLogoError(true)}
                    />
                )}
                <h1 className="tv-boot__title">
                    Samy <span>Electronics</span>
                </h1>
                <p className="tv-boot__sub">CHINNARU • 4K SMART TV &amp; SERVICE</p>
                <div className="tv-boot__bar" aria-hidden="true">
                    <span />
                </div>
            </div>

            <span className="tv-boot__led" aria-hidden="true" />
        </div>
    );
};

export default TvBootIntro;