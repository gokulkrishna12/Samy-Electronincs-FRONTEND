import { Link } from 'react-router-dom';
import { MapPin, Phone, ShieldCheck, Wrench } from 'lucide-react';
import './Footer.scss';

const YoutubeSvg = ({ size = 14 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z" />
    </svg>
);

const Footer = () => {
    return (
        <footer className="footer">
            <div className="container">
                <div className="footer__grid">
                    <div className="footer__col">
                        <div className="footer__brand">
                            <img src="/logo.png" alt="Samy Electronics" className="footer__logo-img" />
                            <div>
                                <h3>Samy Electronics</h3>
                                <span>Service &amp; Sales • Chinnaru</span>
                            </div>
                        </div>
                        <p className="footer__desc">
                            Precision LED, LCD &amp; Smart TV repair workbench and electronics showroom on
                            Sugar Mill Main Road, Chinnaru.
                        </p>
                        <div className="footer__badges">
                            <span className="footer__chip">
                                <ShieldCheck size={13} /> 1-Year Warranty
                            </span>
                            <span className="footer__chip">
                                <Wrench size={13} /> Home Service
                            </span>
                        </div>
                    </div>

                    <div className="footer__col">
                        <h4>Explore</h4>
                        <ul className="footer__list">
                            <li>
                                <Link to="/">Hardware Overview</Link>
                            </li>
                            <li>
                                <Link to="/products">TVs, Stabilizers &amp; Remotes</Link>
                            </li>
                            <li>
                                <Link to="/my-bookings">Order &amp; Booking Status</Link>
                            </li>
                            <li>
                                <a
                                    href="https://www.youtube.com/@SamyElectronics"
                                    target="_blank"
                                    rel="noreferrer"
                                    className="footer__yt-link"
                                >
                                    <YoutubeSvg size={14} /> @SamyElectronics (8.18K+ Subs)
                                </a>
                            </li>
                        </ul>
                    </div>

                    <div className="footer__col">
                        <h4>Showroom &amp; Support</h4>
                        <div className="footer__contact-item">
                            <MapPin size={15} />
                            <span>
                                Sugar Mill Main Road, Chinnaru,
                                <br />
                                Perambalur (Dt), Tamil Nadu
                            </span>
                        </div>
                        <div className="footer__contact-item">
                            <Phone size={15} />
                            <div>
                                <a href="tel:9600751229">
                                    <strong>9600751229</strong> (Primary / GPay)
                                </a>
                                <br />
                                <a href="tel:9443631229">9443631229</a> •{' '}
                                <a href="tel:6382704050">6382704050</a>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="footer__bottom">
                    <p>
                        Copyright © {new Date().getFullYear()} Samy Electronics, Chinnaru.
                    </p>
                    <p className="footer__credit">
                        Developed by <strong>Gokulkrishna</strong>
                    </p>
                    <div className="footer__govt">
                        <img
                            src="/tn-govt.png"
                            alt="Tamil Nadu Government Emblem"
                            className="footer__govt-img"
                        />
                        <span>Udyam Registered Enterprise • Tamil Nadu, India</span>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;