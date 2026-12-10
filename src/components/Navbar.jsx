import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
    Menu,
    X,
    User,
    LogOut,
    ShieldCheck,
    CalendarCheck,
    LayoutDashboard,
    ShoppingBag,
    Phone,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import './Navbar.scss';

const Navbar = () => {
    const { user, isAuthenticated, logout, openAuthModal } = useAuth();
    const [mobileOpen, setMobileOpen] = useState(false);
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        setMobileOpen(false);
        navigate('/');
    };

    const closeMenu = () => setMobileOpen(false);

    return (
        <header className="navbar">
            <div className="container navbar__inner">
                <Link to="/" className="navbar__brand" onClick={closeMenu}>
                    <div className="navbar__logo">
                        <img src="/logo.png" alt="Samy Electronics" />
                    </div>
                    <div className="navbar__brand-text">
                        <span className="navbar__title">Samy Electronics</span>
                        <span className="navbar__subtitle">Chinnaru • Perambalur</span>
                    </div>
                </Link>

                <nav className={`navbar__links ${mobileOpen ? 'is-open' : ''}`}>
                    <NavLink to="/" end onClick={closeMenu} className="navbar__link">
                        Overview
                    </NavLink>
                    <NavLink to="/products" onClick={closeMenu} className="navbar__link">
                        <ShoppingBag size={15} />
                        Store
                    </NavLink>

                    {isAuthenticated && (
                        <NavLink to="/my-bookings" onClick={closeMenu} className="navbar__link">
                            <CalendarCheck size={15} />
                            Bookings
                        </NavLink>
                    )}

                    {isAuthenticated && user?.role === 'EMI_USER' && (
                        <NavLink to="/my-emi" onClick={closeMenu} className="navbar__link navbar__link--emi">
                            <ShieldCheck size={15} />
                            My TV EMI
                        </NavLink>
                    )}

                    {isAuthenticated && user?.role === 'ADMIN' && (
                        <NavLink to="/admin" onClick={closeMenu} className="navbar__link navbar__link--admin">
                            <LayoutDashboard size={15} />
                            Admin
                        </NavLink>
                    )}

                    <div className="navbar__mobile-actions">
                        <a href="tel:9600751229" className="btn-outline">
                            <Phone size={15} /> 9600751229
                        </a>
                        {isAuthenticated ? (
                            <button type="button" className="btn-primary" onClick={handleLogout}>
                                <LogOut size={15} /> Sign Out
                            </button>
                        ) : (
                            <button
                                type="button"
                                className="btn-cta"
                                onClick={() => {
                                    closeMenu();
                                    openAuthModal();
                                }}
                            >
                                <User size={15} /> Sign In
                            </button>
                        )}
                    </div>
                </nav>

                <div className="navbar__actions">
                    {isAuthenticated ? (
                        <div className="navbar__user-box">
                            <div className="navbar__user-info">
                                <span className="navbar__user-name">{user?.name}</span>
                                <span className={`navbar__role-pill role-${(user?.role || 'USER').toLowerCase()}`}>
                                    {user?.role === 'EMI_USER'
                                        ? 'EMI Member'
                                        : user?.role === 'ADMIN'
                                            ? 'Owner'
                                            : 'Member'}
                                </span>
                            </div>
                            <button
                                type="button"
                                className="navbar__logout-btn"
                                onClick={handleLogout}
                                title="Sign Out"
                            >
                                <LogOut size={15} />
                            </button>
                        </div>
                    ) : (
                        <button type="button" className="btn-cta navbar__signin-btn" onClick={() => openAuthModal()}>
                            Sign In
                        </button>
                    )}

                    <button
                        type="button"
                        className="navbar__toggle"
                        onClick={() => setMobileOpen((prev) => !prev)}
                        aria-label="Toggle Menu"
                    >
                        {mobileOpen ? <X size={21} /> : <Menu size={21} />}
                    </button>
                </div>
            </div>
        </header>
    );
};

export default Navbar;