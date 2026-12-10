import { useState, useEffect, useMemo } from 'react';
import {
    Search,
    ShieldCheck,
    ShoppingBag,
    Eye,
    X,
    Tv,
    AlertCircle,
} from 'lucide-react';
import axiosClient, { getErrorMessage } from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';
import BookingModal from '../components/BookingModal';
import './ProductsPage.scss';

const CATEGORIES = [
    { id: 'ALL', label: 'All Hardware' },
    { id: 'TV', label: 'Smart & LED TVs' },
    { id: 'STABILIZER', label: 'Stabilizers' },
    { id: 'UNIVERSAL_REMOTE', label: 'Universal Remotes' },
    { id: 'REMOTE', label: 'Original Remotes' },
    { id: 'ACCESSORY', label: 'Accessories' },
];

const ProductsPage = () => {
    const { isAuthenticated, openAuthModal } = useAuth();
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [category, setCategory] = useState('ALL');
    const [search, setSearch] = useState('');

    const [quickViewProduct, setQuickViewProduct] = useState(null);
    const [bookingProduct, setBookingProduct] = useState(null);

    useEffect(() => {
        const fetchProducts = async () => {
            setLoading(true);
            setError('');
            try {
                const res = await axiosClient.get('/products');
                const list = Array.isArray(res.data) ? res.data : res.data?.products || [];
                setProducts(list);
            } catch (err) {
                setError(getErrorMessage(err, 'Unable to load store catalog.'));
            } finally {
                setLoading(false);
            }
        };
        fetchProducts();
    }, []);

    const filteredProducts = useMemo(() => {
        return products.filter((item) => {
            const matchesCat =
                category === 'ALL' || (item.category || '').toUpperCase() === category;
            const q = search.trim().toLowerCase();
            const matchesSearch =
                !q ||
                (item.name || '').toLowerCase().includes(q) ||
                (item.brand || '').toLowerCase().includes(q) ||
                (item.description || '').toLowerCase().includes(q);
            return matchesCat && matchesSearch;
        });
    }, [products, category, search]);

    const handleBookClick = (product) => {
        if (!isAuthenticated) {
            openAuthModal(() => setBookingProduct(product));
            return;
        }
        setBookingProduct(product);
    };

    return (
        <div className="products-page">
            <div className="container">
                <div className="products-page__header">
                    <span className="pill-badge aqua">
                        <ShieldCheck size={14} /> 1-Year Warranty &amp; Doorstep Home Service
                    </span>
                    <h1>
                        Samy Store. <span>The best way to buy your next TV.</span>
                    </h1>
                    <p>
                        Reserve online with mobile OTP verification—we call you directly to confirm delivery or
                        Chinnaru showroom pickup.
                    </p>
                </div>

                {/* FILTER & SEARCH BAR */}
                <div className="products-page__toolbar">
                    <div className="products-page__cats">
                        {CATEGORIES.map((cat) => (
                            <button
                                key={cat.id}
                                type="button"
                                className={category === cat.id ? 'is-active' : ''}
                                onClick={() => setCategory(cat.id)}
                            >
                                {cat.label}
                            </button>
                        ))}
                    </div>

                    <div className="products-page__search">
                        <Search size={16} />
                        <input
                            type="text"
                            placeholder="Search TV, stabilizer, remote..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                </div>

                {/* CATALOG GRID */}
                {loading ? (
                    <div className="products-page__state">
                        <div className="spinner" />
                        <p>Loading Samy Electronics Store...</p>
                    </div>
                ) : error ? (
                    <div className="products-page__state is-error">
                        <AlertCircle size={26} />
                        <p>{error}</p>
                    </div>
                ) : filteredProducts.length === 0 ? (
                    <div className="products-page__state">
                        <Tv size={34} />
                        <h3>No products found</h3>
                        <p>Try clearing the search box or switching category tabs.</p>
                    </div>
                ) : (
                    <div className="products-grid">
                        {filteredProducts.map((product) => {
                            const inStock = Number(product.stock) > 0;

                            return (
                                <article key={product.id} className="product-card">
                                    <div className="product-card__media">
                                        <div className="product-card__halo" />
                                        {product.image_url ? (
                                            <img src={product.image_url} alt={product.name} loading="lazy" />
                                        ) : (
                                            <div className="product-card__placeholder">
                                                <Tv size={44} />
                                                <span>{product.category}</span>
                                            </div>
                                        )}

                                        <span className="product-card__cat-tag">{product.category}</span>
                                        <span className={`product-card__stock ${inStock ? 'in' : 'out'}`}>
                                            {inStock ? `${product.stock} Available` : 'Out of Stock'}
                                        </span>
                                    </div>

                                    <div className="product-card__body">
                                        {product.brand && <span className="product-card__brand">{product.brand}</span>}
                                        <h3>{product.name}</h3>
                                        <p className="product-card__desc">
                                            {product.description || 'Genuine product with 1-Year Warranty & Home Service.'}
                                        </p>

                                        <div className="product-card__price-row">
                                            <strong className="product-card__price">
                                                ₹{Number(product.price).toLocaleString('en-IN')}
                                            </strong>
                                            <span className="pill-badge aqua">1-Yr Warranty</span>
                                        </div>

                                        <div className="product-card__actions">
                                            <button
                                                type="button"
                                                className="btn-outline"
                                                onClick={() => setQuickViewProduct(product)}
                                            >
                                                <Eye size={15} /> Specs
                                            </button>

                                            <button
                                                type="button"
                                                className="btn-cta"
                                                disabled={!inStock}
                                                onClick={() => handleBookClick(product)}
                                            >
                                                <ShoppingBag size={15} /> {inStock ? 'Book Now' : 'Sold Out'}
                                            </button>
                                        </div>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* QUICK VIEW MODAL */}
            {quickViewProduct && (
                <div className="quick-modal-backdrop" onClick={() => setQuickViewProduct(null)}>
                    <div className="quick-modal" onClick={(e) => e.stopPropagation()}>
                        <button
                            type="button"
                            className="quick-modal__close"
                            onClick={() => setQuickViewProduct(null)}
                        >
                            <X size={18} />
                        </button>

                        <div className="quick-modal__grid">
                            <div className="quick-modal__img">
                                {quickViewProduct.image_url ? (
                                    <img src={quickViewProduct.image_url} alt={quickViewProduct.name} />
                                ) : (
                                    <div className="product-card__placeholder">
                                        <Tv size={56} />
                                    </div>
                                )}
                            </div>

                            <div className="quick-modal__info">
                                <span className="pill-badge aqua">
                                    <ShieldCheck size={14} /> 1-Year Warranty &amp; Home Service
                                </span>
                                <h2>{quickViewProduct.name}</h2>
                                <p className="quick-modal__price">
                                    ₹{Number(quickViewProduct.price).toLocaleString('en-IN')}
                                </p>
                                <p className="quick-modal__desc">{quickViewProduct.description}</p>

                                {quickViewProduct.youtube_url && (
                                    <a
                                        href={quickViewProduct.youtube_url}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="pill-badge orange"
                                    >
                                        Watch Demo on YouTube →
                                    </a>
                                )}

                                <div className="quick-modal__cta">
                                    <button
                                        type="button"
                                        className="btn-cta"
                                        disabled={Number(quickViewProduct.stock) <= 0}
                                        onClick={() => {
                                            const target = quickViewProduct;
                                            setQuickViewProduct(null);
                                            handleBookClick(target);
                                        }}
                                    >
                                        <ShoppingBag size={16} /> Book This Product
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* BOOKING MODAL */}
            <BookingModal
                product={bookingProduct}
                isOpen={Boolean(bookingProduct)}
                onClose={() => setBookingProduct(null)}
            />
        </div>
    );
};

export default ProductsPage;