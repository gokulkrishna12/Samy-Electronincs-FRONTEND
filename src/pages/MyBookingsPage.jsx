import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
    CalendarCheck,
    MapPin,
    Phone,
    Package,
    ShieldCheck,
    ShoppingBag,
    AlertCircle,
} from 'lucide-react';
import axiosClient, { getErrorMessage } from '../api/axiosClient';
import './MyBookingsPage.scss';

const MyBookingsPage = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const loadBookings = async () => {
            try {
                const res = await axiosClient.get('/bookings/my');
                const list = Array.isArray(res.data) ? res.data : res.data?.bookings || [];
                setBookings(list);
            } catch (err) {
                setError(getErrorMessage(err, 'Failed to load your bookings.'));
            } finally {
                setLoading(false);
            }
        };
        loadBookings();
    }, []);

    const getStatusClass = (status) => {
        const s = (status || 'PENDING').toUpperCase();
        if (s === 'DELIVERED') return 'green';
        if (s === 'CONTACTED') return 'aqua';
        if (s === 'CANCELLED') return 'danger';
        return 'orange';
    };

    return (
        <div className="my-bookings-page">
            <div className="container">
                <div className="my-bookings-page__head">
                    <div>
                        <h1>My Product Bookings</h1>
                        <p>
                            Track your booked TVs, stabilizers, and remotes. Our Chinnaru team contacts your
                            verified mobile to confirm delivery or shop pickup.
                        </p>
                    </div>
                    <Link to="/products" className="btn-primary">
                        <ShoppingBag size={17} /> Browse More Products
                    </Link>
                </div>

                {loading ? (
                    <div className="my-bookings-page__empty">
                        <div className="spinner" />
                        <p>Loading your order history...</p>
                    </div>
                ) : error ? (
                    <div className="my-bookings-page__empty is-error">
                        <AlertCircle size={28} />
                        <p>{error}</p>
                    </div>
                ) : bookings.length === 0 ? (
                    <div className="my-bookings-page__empty">
                        <CalendarCheck size={40} />
                        <h3>No Bookings Yet</h3>
                        <p>Explore our store to book TVs, stabilizers, or remotes with 1-Year Warranty.</p>
                        <Link to="/products" className="btn-cta">
                            Go to Store
                        </Link>
                    </div>
                ) : (
                    <div className="bookings-list">
                        {bookings.map((b) => (
                            <article key={b.id} className="booking-card">
                                <div className="booking-card__top">
                                    <div>
                                        <span className={`pill-badge ${getStatusClass(b.status)}`}>
                                            {b.status || 'PENDING'}
                                        </span>
                                        <h3>{b.product_name || b.name || 'Electronics Item'}</h3>
                                    </div>

                                    <div className="booking-card__date">
                                        Booked on{' '}
                                        <strong>
                                            {new Date(b.created_at).toLocaleDateString('en-IN', {
                                                day: '2-digit',
                                                month: 'short',
                                                year: 'numeric',
                                            })}
                                        </strong>
                                    </div>
                                </div>

                                <div className="booking-card__details">
                                    <div>
                                        <Package size={16} />
                                        <span>
                                            Quantity: <strong>{b.quantity}</strong>
                                            {b.product_price
                                                ? ` • Base Price: ₹${Number(b.product_price).toLocaleString('en-IN')}`
                                                : ''}
                                        </span>
                                    </div>
                                    <div>
                                        <Phone size={16} />
                                        <span>
                                            Verified Contact: <strong>{b.mobile}</strong>
                                        </span>
                                    </div>
                                    <div>
                                        <MapPin size={16} />
                                        <span>{b.address}</span>
                                    </div>
                                </div>

                                {b.status === 'DELIVERED' && (
                                    <div className="booking-card__warranty">
                                        <ShieldCheck size={17} />
                                        <span>
                                            Delivered! Covered under <strong>1-Year Samy Electronics Warranty</strong> &amp;
                                            Home Service.
                                        </span>
                                    </div>
                                )}
                            </article>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default MyBookingsPage;