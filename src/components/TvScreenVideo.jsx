import { memo, useEffect, useRef, useState } from 'react';
import './TvScreenVideo.scss';

export const TV_VIDEO = '/videos/tv-demo.mp4';
export const TV_POSTER = '/videos/tv-poster.jpg';

const isLowEnd = () =>
    typeof navigator !== 'undefined' &&
    ((navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) ||
        (navigator.deviceMemory && navigator.deviceMemory <= 2) ||
        navigator.connection?.saveData === true);

const prefersReduced = () =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const TvScreenVideo = memo(({ className = '' }) => {
    const wrapRef = useRef(null);
    const videoRef = useRef(null);
    const [useVideo, setUseVideo] = useState(() => !isLowEnd() && !prefersReduced());
    const [ready, setReady] = useState(false);

    useEffect(() => {
        const wrap = wrapRef.current;
        if (!wrap) return undefined;
        const io = new IntersectionObserver(
            ([entry]) => {
                wrap.classList.toggle('is-visible', entry.isIntersecting);
                const v = videoRef.current;
                if (!useVideo || !v) return;
                if (entry.isIntersecting) v.play().catch(() => { });
                else v.pause();
            },
            { threshold: 0.05 }
        );
        io.observe(wrap);
        return () => io.disconnect();
    }, [useVideo]);

    return (
        <div ref={wrapRef} className={`tv-screen ${className}`}>
            {!ready && <div className="tv-screen__fallback" />}
            {useVideo && (
                <video
                    ref={videoRef}
                    className={`tv-screen__video ${ready ? 'is-ready' : ''}`}
                    poster={TV_POSTER}
                    muted
                    loop
                    playsInline
                    preload="metadata"
                    onLoadedData={() => setReady(true)}
                    onError={() => setUseVideo(false)}
                >
                    <source src={TV_VIDEO} type="video/mp4" />
                </video>
            )}
            <div className="tv-screen__glass" />
        </div>
    );
});

export default TvScreenVideo;