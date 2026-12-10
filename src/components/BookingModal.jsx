import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
    X,
    Smartphone,
    CheckCircle2,
    MapPin,
    PhoneCall,
    MessageCircle,
    AlertCircle,
    ShieldCheck,
    Package,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import axiosClient, { getErrorMessage } from '../api/axiosClient';
import './BookingModal.scss';

const BookingModal = ({ product, isOpen, onClose }) => {
    const { user, sendMobileOtp, verifyMobileOtp } = useAuth();

    const [phone, setPhone] = useState('');
    const [otpSent, setOtpSent] = useState(false);
    const [otpCode, setOtpCode] = useState('');
    const [devOtpHint, setDevOtpHint] = useState('');
    const [changeNumberMode, setChangeNumberMode] = useState(false);

    const [quantity, setQuantity] = useState(1);
    const [address, setAddress] = useState('');
    const [loadingOtp, setLoadingOtp] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [bookingSuccess, setBookingSuccess] = useState(null);

    useEffect(() => {
        if (isOpen && user) {
            setPhone(user.phone || '');
            setAddress(user.address || '');
            setChangeNumberMode(false);
            setOtpSent(false);
            setOtpCode('');
            setDevOtpHint('');
            setError('');
            setBookingSuccess(null);
            setQuantity(1);
        }
    }, [isOpen, user, product]);

    if (!isOpen || !product || !user) return null;

    const isMobileVerified = Boolean(user.mobile_verified) && !changeNumberMode;

    const handleSendOtp = async () => {
        const cleaned = phone.replace(/\D/g, '').slice(-10);
        if (cleaned.length !== 10) {
            setError('Please enter a valid 10-digit mobile number.');
            return;
        }
        setLoadingOtp(true);
        setError('');
        try {
            const data = await sendMobileOtp(cleaned);
            setOtpSent(true);
            if (data?.devOtp) {
                setDevOtpHint(data.devOtp);
            }
        } catch (err) {
            setError(getErrorMessage(err, 'Failed to send SMS OTP.'));
        } finally {
            setLoadingOtp(false);
        }
    };

    const handleVerifyOtp = async () => {
        const cleaned = phone.replace(/\D/g, '').slice(-10);
        if (otpCode.trim().length !== 6) {
            setError('Enter the 6-digit OTP sent to your mobile.');
            return;
        }
        setLoadingOtp(true);
        setError('');
        try {
            await verifyMobileOtp(cleaned, otpCode.trim());
            setChangeNumberMode(false);
            setOtpSent(false);
            setDevOtpHint('');
        } catch (err) {
            setError(getErrorMessage(err, 'Invalid or expired OTP.'));
        } finally {
            setLoadingOtp(false);
        }
    };

    const handleBookingSubmit = async (e) => {
        e.preventDefault();
        if (!isMobileVerified) {
            setError('Please verify your mobile number via SMS OTP before booking.');
            return;
        }
        if (address.trim().length < 8) {
            setError('Please enter your complete delivery address (village/street, town, pincode).');
            return;
        }

        setSubmitting(true);
        setError('');
        try {
            const activePhone = (user.phone || phone).replace(/\D/g, '').slice(-10);
            const res = await axiosClient.post('/bookings', {
                product_id: product.id,
                quantity: Number(quantity),
                mobile: activePhone,
                email: user.email,
                address: address.trim(),
            });
            setBookingSuccess(res.data?.booking || res.data);
        } catch (err) {
            setError(getErrorMessage(err, 'Could not place booking. Please try again.'));
        } finally {
            setSubmitting(false);
        }
    };

    const shopWhatsapp = import.meta.env.VITE_SHOP_WHATSAPP || '919600751229';
    const waMessage = encodeURIComponent(
        `Vanakkam Samy Electronics! I booked *${product.name}* (Qty: ${quantity}). My Mobile: ${user.phone || phone}. Address: ${address}`
    );

    return (
        <div className="booking-backdrop" onClick={onClose}>
            <div className="booking-modal" onClick={(e) => e.stopPropagation()}>
                <button type="button" className="booking-modal__close" onClick={onClose}>
                    <X size={20} />
                </button>

                {bookingSuccess ? (
                    <div className="booking-modal__success">
                        <div className="booking-modal__success-icon">
                            <CheckCircle2 size={44} />
                        </div>
                        <h2>Booking Request Sent!</h2>
                        <p className="booking-modal__success-lead">
                            Your order details for <strong>{product.name}</strong> (Qty: {quantity}) have been
                            sent directly to <strong>Samy Electronics</strong>.
                        </p>

                        <div className="booking-modal__call-card">
                            <PhoneCall size={22} />
                            <div>
                                <strong>What Happens Next?</strong>
                                <p>
                                    Owner will call your verified mobile (<strong>{user.phone || phone}</strong>)
                                    shortly to confirm final price + delivery charge or Chinnaru shop pickup.
                                </p>
                            </div>
                        </div>

                        <div className="booking-modal__success-actions">
                            <a
                                href={`https://wa.me/${shopWhatsapp}?text=${waMessage}`}
                                target="_blank"
                                rel="noreferrer"
                                className="btn-whatsapp"
                            >
                                <MessageCircle size={18} /> Message on WhatsApp
                            </a>
                            <Link to="/my-bookings" className="btn-primary" onClick={onClose}>
                                View My Bookings
                            </Link>
                        </div>
                    </div>
                ) : (
                    <>
                        <div className="booking-modal__product-bar">
                            <div>
                                <span className="pill-badge aqua">
                                    <ShieldCheck size={14} /> 1-Year Warranty &amp; Home Service
                                </span>
                                <h3>{product.name}</h3>
                                <p className="booking-modal__price">
                                    ₹{Number(product.price).toLocaleString('en-IN')}{' '}
                                    <span>(Inclusive of margin • Delivery confirmed on call)</span>
                                </p>
                            </div>
                        </div>

                        {error && (
                            <div className="booking-modal__error">
                                <AlertCircle size={17} />
                                <span>{error}</span>
                            </div>
                        )}

                        {/* STEP 1: MANDATORY MOBILE SMS OTP VERIFICATION */}
                        <div className="booking-modal__otp-box">
                            <div className="booking-modal__otp-head">
                                <Smartphone size={19} />
                                <strong>Step 1: Original Mobile Number Verification</strong>
                            </div>

                            {isMobileVerified ? (
                                <div className="booking-modal__verified-row">
                                    <span className="pill-badge green">
                                        <CheckCircle2 size={15} /> Verified: +91 {user.phone}
                                    </span>
                                    <button
                                        type="button"
                                        className="booking-modal__link-btn"
                                        onClick={() => setChangeNumberMode(true)}
                                    >
                                        Change Number
                                    </button>
                                </div>
                            ) : (
                                <div className="booking-modal__otp-controls">
                                    <div className="booking-modal__phone-row">
                                        <input
                                            type="tel"
                                            maxLength={10}
                                            placeholder="Enter 10-digit mobile number"
                                            value={phone}
                                            onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                                        />
                                        <button
                                            type="button"
                                            className="btn-primary"
                                            onClick={handleSendOtp}
                                            disabled={loadingOtp}
                                        >
                                            {loadingOtp ? 'Sending...' : otpSent ? 'Resend OTP' : 'Send SMS OTP'}
                                        </button>
                                    </div>

                                    {otpSent && (
                                        <div className="booking-modal__verify-row">
                                            <input
                                                type="text"
                                                maxLength={6}
                                                placeholder="Enter 6-digit OTP"
                                                value={otpCode}
                                                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                                            />
                                            <button
                                                type="button"
                                                className="btn-cta"
                                                onClick={handleVerifyOtp}
                                                disabled={loadingOtp}
                                            >
                                                Verify OTP
                                            </button>
                                        </div>
                                    )}

                                    {devOtpHint && (
                                        <p className="booking-modal__dev-hint">
                                            Test Mode OTP: <strong>{devOtpHint}</strong>
                                        </p>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* STEP 2: DELIVERY ADDRESS & CONFIRM BOOKING */}
                        <form onSubmit={handleBookingSubmit} className="booking-modal__form">
                            <div className="booking-modal__row">
                                <label>
                                    <span>
                                        <Package size={15} /> Quantity
                                    </span>
                                    <input
                                        type="number"
                                        min={1}
                                        max={Math.max(1, Number(product.stock) || 10)}
                                        value={quantity}
                                        onChange={(e) => setQuantity(e.target.value)}
                                        required
                                    />
                                </label>

                                <label>
                                    <span>Registered Email</span>
                                    <input type="email" value={user.email} disabled />
                                </label>
                            </div>

                            <label className="booking-modal__address">
                                <span>
                                    <MapPin size={15} /> Full Delivery Address (Village / Street, Town, Pincode)
                                </span>
                                <textarea
                                    rows={3}
                                    placeholder="Enter your complete address so we can calculate delivery or schedule doorstep service..."
                                    value={address}
                                    onChange={(e) => setAddress(e.target.value)}
                                    required
                                />
                            </label>

                            <p className="booking-modal__emi-note">
                                Want <strong>0% Extra Interest TV EMI</strong>? Visit{' '}
                                <strong>Samy Electronics, Chinnaru</strong> in person after booking—Admin will activate
                                your EMI dashboard immediately!
                            </p>

                            <button
                                type="submit"
                                className="btn-cta booking-modal__submit"
                                disabled={submitting || !isMobileVerified}
                            >
                                {submitting ? 'Confirming Booking...' : 'Confirm Product Booking'}
                            </button>
                        </form>
                    </>
                )}
            </div>
        </div>
    );
};

export default BookingModal;