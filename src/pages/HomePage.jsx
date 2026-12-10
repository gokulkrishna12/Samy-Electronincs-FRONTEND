import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Phone, ArrowRight, Zap, UserCheck } from 'lucide-react';
import TvExplodeStage from '../components/TvExplodeStage';
import RepairSlider from '../components/RepairSlider';
import MotherboardTrustSection from '../components/MotherboardTrustSection';
import './HomePage.scss';

const YOUTUBE_URL = 'https://www.youtube.com/@SamyElectronics';

const YoutubeSvg = ({ size = 15 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z" />
    </svg>
);

const TV_BRANDS = [
    'SAMSUNG',
    'SONY BRAVIA',
    'LG OLED & UHD',
    'ONEPLUS TV',
    'MI / XIAOMI',
    'TCL',
    'PANASONIC',
    'VU TELEVISIONS',
    'REALME',
    'HISENSE',
];

const HomePage = () => {
    const [ownerImgError, setOwnerImgError] = useState(false);

    return (
        <div className="home-page">
            {/* COMPACT MOBILE-FIRST HERO */}
            <section className="hero">
                <div className="container hero__grid">
                    <div className="hero__content">
                        <h1>
                            Trusted <span className="gradient-text">TV Sales &amp; Expert Repair</span> Built for
                            Chinnaru.
                        </h1>

                        <p className="hero__lead">
                            4K Smart LED TVs, stabilizers, remotes, and motherboard &amp; backlight repair —{' '}
                            <strong>Samy Electronics</strong> delivers honest pricing, doorstep service, and{' '}
                            <strong>0% Extra Interest In-Person TV EMI</strong>.
                        </p>

                        <div className="hero__ctas">
                            <Link to="/products" className="btn-cta">
                                Store &amp; TVs <ArrowRight size={13} />
                            </Link>
                            <a href="tel:9600751229" className="btn-outline">
                                <Phone size={13} /> 9600751229
                            </a>
                        </div>

                        {/* LONG SLEEK RED YOUTUBE BUTTON (8.18K+ FAMILY) */}
                        <a
                            href={YOUTUBE_URL}
                            target="_blank"
                            rel="noreferrer"
                            className="hero__yt-long"
                            aria-label="Open Samy Electronics YouTube Channel"
                        >
                            <YoutubeSvg size={16} />
                            <span>8.18K+ YouTube Family</span>
                            <ArrowRight size={14} className="hero__yt-arrow" />
                        </a>
                    </div>

                    <div className="hero__visual">
                        <div className="hero__studio-card">
                            <div className="hero__owner-frame">
                                {!ownerImgError ? (
                                    <img
                                        src="/owner.png"
                                        alt="Samy — Founder & Master TV Technician at Samy Electronics"
                                        onError={() => setOwnerImgError(true)}
                                    />
                                ) : (
                                    <div className="hero__owner-fallback">
                                        <UserCheck size={32} />
                                        <strong>Samy • Founder &amp; Master TV Technician</strong>
                                        <span>Save photo at FRONTEND/public/owner.png</span>
                                    </div>
                                )}
                            </div>

                            <div className="hero__studio-footer">
                                <div>
                                    <h3>Samy • Founder &amp; Master TV Technician</h3>
                                    <p>Sugar Mill Main Road, Chinnaru • Perambalur (Dt)</p>
                                </div>
                                <span className="govt-verified-badge">
                                    <img
                                        src="/tn-govt.png"
                                        alt="Tamil Nadu Government Emblem"
                                        className="govt-verified-badge__img"
                                    />
                                    <span>Udyam Verified</span>
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* 3D TV OPENING -> 8 PARTS -> RESTORED TV */}
            <TvExplodeStage />

            {/* 100% SEAMLESS INFINITE RUNNING TV BRAND MARQUEE (ZERO CUT) */}
            <section className="brand-marquee" aria-label="Supported TV Brands">
                <div className="brand-marquee__track">
                    {[0, 1].map((dup) => (
                        <div key={dup} className="brand-marquee__group" aria-hidden={dup === 1}>
                            {[...TV_BRANDS, ...TV_BRANDS].map((brand, index) => (
                                <span key={`${dup}-${index}`} className="brand-marquee__item">
                                    <Zap size={11} /> {brand}
                                </span>
                            ))}
                        </div>
                    ))}
                </div>
            </section>

            {/* BEFORE / AFTER REPAIR SLIDER */}
            <RepairSlider />

            {/* UNIFIED 6-BOX (2x3) TV MOTHERBOARD EXPLODE TRUST SECTION */}
            <MotherboardTrustSection />
        </div>
    );
};

export default HomePage;