import { useState } from 'react';
import { GoogleLogin } from '@react-oauth/google';
import { X, Mail, Lock, User, Phone, Tv, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../api/axiosClient';
import './AuthModal.scss';

const AuthModal = () => {
    const { authModalOpen, closeAuthModal, login, register, googleLogin } = useAuth();
    const [mode, setMode] = useState('login'); // 'login' | 'register'
    const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');

    if (!authModalOpen) return null;

    const handleChange = (e) => {
        setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setError('');
        try {
            if (mode === 'login') {
                await login(form.email.trim(), form.password);
            } else {
                await register({
                    name: form.name.trim(),
                    email: form.email.trim(),
                    phone: form.phone.trim(),
                    password: form.password,
                });
            }
        } catch (err) {
            setError(getErrorMessage(err, 'Authentication failed. Please check your details.'));
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="auth-modal-backdrop" onClick={closeAuthModal}>
            <div className="auth-modal" onClick={(e) => e.stopPropagation()}>
                <button type="button" className="auth-modal__close" onClick={closeAuthModal}>
                    <X size={20} />
                </button>

                <div className="auth-modal__header">
                    <div className="auth-modal__icon">
                        <Tv size={24} />
                    </div>
                    <h2>{mode === 'login' ? 'Welcome Back' : 'Create Customer Account'}</h2>
                    <p>Sign in to book TVs, stabilizers, remotes &amp; track your orders.</p>
                </div>

                <div className="auth-modal__google">
                    <GoogleLogin
                        onSuccess={async (res) => {
                            try {
                                setError('');
                                await googleLogin(res.credential);
                            } catch (err) {
                                setError(getErrorMessage(err, 'Google Sign-In failed.'));
                            }
                        }}
                        onError={() => setError('Google Sign-In popup was cancelled or failed.')}
                        shape="pill"
                        size="large"
                        width="320"
                        text="continue_with"
                    />
                </div>

                <div className="auth-modal__divider">
                    <span>OR CONTINUE WITH EMAIL</span>
                </div>

                <div className="auth-modal__tabs">
                    <button
                        type="button"
                        className={mode === 'login' ? 'is-active' : ''}
                        onClick={() => {
                            setMode('login');
                            setError('');
                        }}
                    >
                        Login
                    </button>
                    <button
                        type="button"
                        className={mode === 'register' ? 'is-active' : ''}
                        onClick={() => {
                            setMode('register');
                            setError('');
                        }}
                    >
                        New Register
                    </button>
                </div>

                {error && (
                    <div className="auth-modal__error">
                        <AlertCircle size={17} />
                        <span>{error}</span>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="auth-modal__form">
                    {mode === 'register' && (
                        <>
                            <label className="auth-modal__field">
                                <span>Full Name</span>
                                <div className="auth-modal__input-wrap">
                                    <User size={18} />
                                    <input
                                        type="text"
                                        name="name"
                                        placeholder="Enter your full name"
                                        value={form.name}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                            </label>

                            <label className="auth-modal__field">
                                <span>10-Digit Mobile Number</span>
                                <div className="auth-modal__input-wrap">
                                    <Phone size={18} />
                                    <input
                                        type="tel"
                                        name="phone"
                                        placeholder="e.g. 9876543210"
                                        maxLength={10}
                                        value={form.phone}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                            </label>
                        </>
                    )}

                    <label className="auth-modal__field">
                        <span>Email Address</span>
                        <div className="auth-modal__input-wrap">
                            <Mail size={18} />
                            <input
                                type="email"
                                name="email"
                                placeholder="you@example.com"
                                value={form.email}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    </label>

                    <label className="auth-modal__field">
                        <span>Password</span>
                        <div className="auth-modal__input-wrap">
                            <Lock size={18} />
                            <input
                                type="password"
                                name="password"
                                placeholder="Minimum 6 characters"
                                minLength={6}
                                value={form.password}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    </label>

                    <button type="submit" className="btn-cta auth-modal__submit" disabled={submitting}>
                        {submitting
                            ? 'Please Wait...'
                            : mode === 'login'
                                ? 'Sign In to Account'
                                : 'Create Account'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default AuthModal;