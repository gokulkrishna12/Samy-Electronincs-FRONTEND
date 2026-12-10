import { useState, useEffect, useCallback } from 'react';
import {
    Package,
    ClipboardList,
    UserPlus,
    BookOpenCheck,
    Plus,
    Trash2,
    Upload,
    PhoneCall,
    CheckCircle2,
    RotateCcw,
    Banknote,
    Search,
    AlertCircle,
} from 'lucide-react';
import axiosClient, { getErrorMessage } from '../api/axiosClient';
import './AdminDashboardPage.scss';

const AdminDashboardPage = () => {
    const [activeTab, setActiveTab] = useState('orders'); // 'orders' | 'promote' | 'ledger' | 'products'
    const [bannerMsg, setBannerMsg] = useState({ type: '', text: '' });

    // Products State
    const [products, setProducts] = useState([]);
    const [productForm, setProductForm] = useState({
        name: '',
        category: 'TV',
        brand: '',
        price: '',
        stock: '5',
        description: '',
        image_url: '',
        youtube_url: '',
    });
    const [uploadingImg, setUploadingImg] = useState(false);

    // Bookings & Delivered History State
    const [bookings, setBookings] = useState([]);
    const [bookingFilter, setBookingFilter] = useState('ALL');

    // In-Person EMI Promotion State
    const [userSearch, setUserSearch] = useState('');
    const [searchedUsers, setSearchedUsers] = useState([]);
    const [selectedUser, setSelectedUser] = useState(null);
    const [emiForm, setEmiForm] = useState({
        product_id: '',
        aadhaar_last4: '',
        pan_number: '',
        down_payment: '3000',
        tenure_months: '4',
        first_due_date: new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
    });

    // EMI Ledger State
    const [emiPlans, setEmiPlans] = useState([]);

    const showToast = (type, text) => {
        setBannerMsg({ type, text });
        setTimeout(() => setBannerMsg({ type: '', text: '' }), 4500);
    };

    const loadProducts = useCallback(async () => {
        try {
            const res = await axiosClient.get('/products');
            setProducts(Array.isArray(res.data) ? res.data : res.data?.products || []);
        } catch {
            // handled per tab
        }
    }, []);

    const loadBookings = useCallback(async () => {
        try {
            const res = await axiosClient.get('/bookings');
            setBookings(Array.isArray(res.data) ? res.data : res.data?.bookings || []);
        } catch (err) {
            showToast('error', getErrorMessage(err, 'Failed to load bookings.'));
        }
    }, []);

    const loadEmiLedger = useCallback(async () => {
        try {
            const res = await axiosClient.get('/emi/all');
            setEmiPlans(Array.isArray(res.data) ? res.data : res.data?.plans || []);
        } catch (err) {
            showToast('error', getErrorMessage(err, 'Failed to load EMI ledger.'));
        }
    }, []);

    const searchCustomers = useCallback(async (query = '') => {
        try {
            const res = await axiosClient.get(`/admin/users?search=${encodeURIComponent(query)}`);
            setSearchedUsers(Array.isArray(res.data) ? res.data : res.data?.users || []);
        } catch {
            setSearchedUsers([]);
        }
    }, []);

    useEffect(() => {
        loadProducts();
        loadBookings();
        loadEmiLedger();
        searchCustomers('');
    }, [loadProducts, loadBookings, loadEmiLedger, searchCustomers]);

    // Cloudinary Direct Unsigned Upload
    const handleCloudinaryUpload = async (file) => {
        if (!file) return;
        const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
        const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;
        if (!cloudName || !uploadPreset) {
            showToast('error', 'Missing VITE_CLOUDINARY_CLOUD_NAME or VITE_CLOUDINARY_UPLOAD_PRESET in .env');
            return;
        }

        setUploadingImg(true);
        try {
            const data = new FormData();
            data.append('file', file);
            data.append('upload_preset', uploadPreset);
            const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
                method: 'POST',
                body: data,
            });
            const json = await res.json();
            if (json.secure_url) {
                setProductForm((prev) => ({ ...prev, image_url: json.secure_url }));
                showToast('success', 'Product image uploaded to Cloudinary!');
            } else {
                throw new Error('Upload failed');
            }
        } catch {
            showToast('error', 'Cloudinary image upload failed.');
        } finally {
            setUploadingImg(false);
        }
    };

    const handleAddProduct = async (e) => {
        e.preventDefault();
        try {
            await axiosClient.post('/products', {
                ...productForm,
                price: Number(productForm.price),
                stock: Number(productForm.stock),
            });
            setProductForm({
                name: '',
                category: 'TV',
                brand: '',
                price: '',
                stock: '5',
                description: '',
                image_url: '',
                youtube_url: '',
            });
            await loadProducts();
            showToast('success', 'Product added to store!');
        } catch (err) {
            showToast('error', getErrorMessage(err, 'Failed to add product.'));
        }
    };

    const handleStockUpdate = async (id, newStock) => {
        try {
            await axiosClient.patch(`/products/${id}/stock`, { stock: Number(newStock) });
            await loadProducts();
            showToast('success', 'Stock updated.');
        } catch (err) {
            showToast('error', getErrorMessage(err, 'Could not update stock.'));
        }
    };

    const handleDeleteProduct = async (id) => {
        if (!window.confirm('Delete this product from the store?')) return;
        try {
            await axiosClient.delete(`/products/${id}`);
            await loadProducts();
            showToast('success', 'Product deleted.');
        } catch (err) {
            showToast('error', getErrorMessage(err, 'Could not delete product.'));
        }
    };

    const handleBookingStatus = async (bookingId, status) => {
        try {
            await axiosClient.patch(`/bookings/${bookingId}/status`, { status });
            await loadBookings();
            showToast(
                'success',
                status === 'DELIVERED'
                    ? 'Marked Delivered & Warranty confirmation sent to customer!'
                    : `Order updated to ${status}.`
            );
        } catch (err) {
            showToast('error', getErrorMessage(err, 'Could not update order status.'));
        }
    };

    const handlePromoteCustomer = async (e) => {
        e.preventDefault();
        if (!selectedUser) {
            showToast('error', 'Please select a registered customer first.');
            return;
        }
        if (!/^\d{4}$/.test(emiForm.aadhaar_last4)) {
            showToast('error', 'Enter only the last 4 digits of Aadhaar (UIDAI compliance).');
            return;
        }

        try {
            await axiosClient.post('/emi/promote', {
                user_id: selectedUser.id,
                product_id: emiForm.product_id,
                aadhaar_last4: emiForm.aadhaar_last4,
                pan_number: emiForm.pan_number.trim().toUpperCase(),
                down_payment: Number(emiForm.down_payment),
                tenure_months: Number(emiForm.tenure_months),
                first_due_date: emiForm.first_due_date,
            });

            showToast(
                'success',
                `${selectedUser.name} promoted to EMI_USER! Dashboard unlocked & schedule emailed.`
            );
            setSelectedUser(null);
            setEmiForm((prev) => ({ ...prev, aadhaar_last4: '', pan_number: '' }));
            await loadEmiLedger();
            await searchCustomers(userSearch);
        } catch (err) {
            showToast('error', getErrorMessage(err, 'EMI promotion failed.'));
        }
    };

    const handleAcknowledgeUpi = async (installmentId, acknowledged) => {
        try {
            await axiosClient.patch(`/emi/installments/${installmentId}/acknowledge`, {
                acknowledged,
            });
            await loadEmiLedger();
            showToast(
                'success',
                acknowledged ? 'Payment verified with Got It ✓!' : 'Payment reverted to PENDING.'
            );
        } catch (err) {
            showToast('error', getErrorMessage(err, 'Action failed.'));
        }
    };

    const handleMarkCash = async (installmentId, includeLateFee = false) => {
        try {
            await axiosClient.patch(`/emi/installments/${installmentId}/mark-cash`, {
                include_late_fee: includeLateFee,
            });
            await loadEmiLedger();
            showToast('success', 'Installment marked PAID via Cash!');
        } catch (err) {
            showToast('error', getErrorMessage(err, 'Failed to mark cash payment.'));
        }
    };

    const tvProducts = products.filter((p) => (p.category || '').toUpperCase() === 'TV');
    const selectedTvObj = tvProducts.find((t) => String(t.id) === String(emiForm.product_id));
    const promoBalance = selectedTvObj
        ? Math.max(0, Number(selectedTvObj.price) - Number(emiForm.down_payment || 0))
        : 0;
    const promoMonthly = Math.ceil(promoBalance / Number(emiForm.tenure_months || 4));

    const filteredBookings = bookings.filter((b) =>
        bookingFilter === 'ALL' ? true : (b.status || '').toUpperCase() === bookingFilter
    );

    return (
        <div className="admin-page">
            <div className="container">
                <div className="admin-page__header">
                    <h1>Samy Electronics — Owner Control Panel</h1>
                    <p>
                        Manage customer orders &amp; delivered records, promote in-person TV EMI customers,
                        verify UPI UTRs with <strong>Got It ✓</strong>, and update store catalog.
                    </p>
                </div>

                {bannerMsg.text && (
                    <div className={`admin-toast is-${bannerMsg.type}`}>
                        <AlertCircle size={18} />
                        <span>{bannerMsg.text}</span>
                    </div>
                )}

                {/* NAVIGATION TABS */}
                <div className="admin-tabs">
                    <button
                        type="button"
                        className={activeTab === 'orders' ? 'is-active' : ''}
                        onClick={() => setActiveTab('orders')}
                    >
                        <ClipboardList size={18} /> Orders &amp; Delivered ({bookings.length})
                    </button>
                    <button
                        type="button"
                        className={activeTab === 'promote' ? 'is-active' : ''}
                        onClick={() => setActiveTab('promote')}
                    >
                        <UserPlus size={18} /> In-Person EMI Promotion
                    </button>
                    <button
                        type="button"
                        className={activeTab === 'ledger' ? 'is-active' : ''}
                        onClick={() => setActiveTab('ledger')}
                    >
                        <BookOpenCheck size={18} /> EMI Ledger &amp; Got It ✓ ({emiPlans.length})
                    </button>
                    <button
                        type="button"
                        className={activeTab === 'products' ? 'is-active' : ''}
                        onClick={() => setActiveTab('products')}
                    >
                        <Package size={18} /> Products &amp; Stock ({products.length})
                    </button>
                </div>

                {/* TAB 1: ORDERS & DELIVERED HISTORY */}
                {activeTab === 'orders' && (
                    <section className="admin-section">
                        <div className="admin-filter-row">
                            {['ALL', 'PENDING', 'CONTACTED', 'DELIVERED', 'CANCELLED'].map((st) => (
                                <button
                                    key={st}
                                    type="button"
                                    className={bookingFilter === st ? 'is-active' : ''}
                                    onClick={() => setBookingFilter(st)}
                                >
                                    {st}
                                </button>
                            ))}
                        </div>

                        <div className="admin-cards-list">
                            {filteredBookings.length === 0 ? (
                                <p className="admin-empty">No bookings in this category.</p>
                            ) : (
                                filteredBookings.map((b) => (
                                    <div key={b.id} className="admin-order-card">
                                        <div className="admin-order-card__main">
                                            <span
                                                className={`pill-badge ${b.status === 'DELIVERED'
                                                    ? 'green'
                                                    : b.status === 'CONTACTED'
                                                        ? 'aqua'
                                                        : 'orange'
                                                    }`}
                                            >
                                                {b.status}
                                            </span>
                                            <h3>
                                                {b.product_name || 'Product'} × {b.quantity}
                                            </h3>
                                            <p>
                                                Customer: <strong>{b.user_name || b.email}</strong> •{' '}
                                                <a href={`tel:${b.mobile}`} className="call-link">
                                                    <PhoneCall size={14} /> {b.mobile}
                                                </a>
                                            </p>
                                            <p className="address-line">Address: {b.address}</p>
                                        </div>

                                        <div className="admin-order-card__actions">
                                            <button
                                                type="button"
                                                className="btn-outline"
                                                onClick={() => handleBookingStatus(b.id, 'CONTACTED')}
                                            >
                                                Mark Contacted
                                            </button>
                                            <button
                                                type="button"
                                                className="btn-cta"
                                                onClick={() => handleBookingStatus(b.id, 'DELIVERED')}
                                            >
                                                <CheckCircle2 size={16} /> Mark Delivered
                                            </button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </section>
                )}

                {/* TAB 2: IN-PERSON PROMOTE TO EMI USER */}
                {activeTab === 'promote' && (
                    <section className="admin-section admin-promote-grid">
                        <div className="admin-card-box">
                            <h3>1. Select Registered Customer (In Shop)</h3>
                            <div className="admin-search-box">
                                <Search size={17} />
                                <input
                                    type="text"
                                    placeholder="Search by mobile number, name, or email..."
                                    value={userSearch}
                                    onChange={(e) => {
                                        setUserSearch(e.target.value);
                                        searchCustomers(e.target.value);
                                    }}
                                />
                            </div>

                            <div className="admin-user-list">
                                {searchedUsers.map((u) => (
                                    <button
                                        key={u.id}
                                        type="button"
                                        className={`admin-user-item ${selectedUser?.id === u.id ? 'is-selected' : ''}`}
                                        onClick={() => setSelectedUser(u)}
                                    >
                                        <div>
                                            <strong>{u.name}</strong>
                                            <span>
                                                {u.phone || 'No Phone'} • {u.email}
                                            </span>
                                        </div>
                                        <span className="pill-badge">{u.role}</span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        <form className="admin-card-box admin-promote-form" onSubmit={handlePromoteCustomer}>
                            <h3>2. Verify ID &amp; Configure In-Person TV EMI</h3>
                            {selectedUser ? (
                                <div className="selected-user-pill">
                                    Selected: <strong>{selectedUser.name}</strong> ({selectedUser.phone || selectedUser.email})
                                </div>
                            ) : (
                                <p className="hint-text">Select a customer on the left first.</p>
                            )}

                            <label>
                                <span>Select TV Model</span>
                                <select
                                    value={emiForm.product_id}
                                    onChange={(e) => setEmiForm((p) => ({ ...p, product_id: e.target.value }))}
                                    required
                                >
                                    <option value="">-- Choose TV Product --</option>
                                    {tvProducts.map((tv) => (
                                        <option key={tv.id} value={tv.id}>
                                            {tv.name} — ₹{Number(tv.price).toLocaleString('en-IN')}
                                        </option>
                                    ))}
                                </select>
                            </label>

                            <div className="two-col">
                                <label>
                                    <span>Aadhaar Last 4 Digits Only (UIDAI Safe)</span>
                                    <input
                                        type="text"
                                        maxLength={4}
                                        placeholder="Last 4 digits"
                                        value={emiForm.aadhaar_last4}
                                        onChange={(e) =>
                                            setEmiForm((p) => ({
                                                ...p,
                                                aadhaar_last4: e.target.value.replace(/\D/g, ''),
                                            }))
                                        }
                                        required
                                    />
                                </label>

                                <label>
                                    <span>PAN Card Number</span>
                                    <input
                                        type="text"
                                        maxLength={10}
                                        placeholder="10-char PAN"
                                        value={emiForm.pan_number}
                                        onChange={(e) =>
                                            setEmiForm((p) => ({ ...p, pan_number: e.target.value.toUpperCase() }))
                                        }
                                        required
                                    />
                                </label>
                            </div>

                            <div className="two-col">
                                <label>
                                    <span>"Advance / Down Payment Received (₹)"</span>
                                    <input
                                        type="number"
                                        min={0}
                                        value={emiForm.down_payment}
                                        onChange={(e) => setEmiForm((p) => ({ ...p, down_payment: e.target.value }))}
                                        required
                                    />
                                </label>

                                <label>
                                    <span>EMI Months (0% Extra Interest)</span>
                                    <select
                                        value={emiForm.tenure_months}
                                        onChange={(e) => setEmiForm((p) => ({ ...p, tenure_months: e.target.value }))}
                                    >
                                        <option value="4">4 Months</option>
                                        <option value="6">6 Months</option>
                                    </select>
                                </label>
                            </div>

                            <label>
                                <span>First Installment Due Date</span>
                                <input
                                    type="date"
                                    value={emiForm.first_due_date}
                                    onChange={(e) => setEmiForm((p) => ({ ...p, first_due_date: e.target.value }))}
                                    required
                                />
                            </label>

                            {selectedTvObj && (
                                <div className="promo-math-box">
                                    <span>
                                        Balance: <strong>₹{promoBalance.toLocaleString('en-IN')}</strong>
                                    </span>
                                    <strong>
                                        Monthly EMI: ₹{promoMonthly.toLocaleString('en-IN')} × {emiForm.tenure_months} mo
                                    </strong>
                                </div>
                            )}

                            <button type="submit" className="btn-cta">
                                <UserPlus size={18} /> Promote to EMI User &amp; Activate
                            </button>
                        </form>
                    </section>
                )}

                {/* TAB 3: EMI LEDGER & "GOT IT ✓" */}
                {activeTab === 'ledger' && (
                    <section className="admin-section">
                        {emiPlans.length === 0 ? (
                            <p className="admin-empty">No active TV EMI plans yet.</p>
                        ) : (
                            emiPlans.map((plan) => (
                                <div key={plan.id} className="admin-ledger-card">
                                    <div className="admin-ledger-card__head">
                                        <div>
                                            <h3>
                                                {plan.customer_name || plan.user_name} ({plan.customer_phone || plan.phone})
                                            </h3>
                                            <p>
                                                TV: <strong>{plan.product_name}</strong> • Total: ₹
                                                {Number(plan.total_price).toLocaleString('en-IN')} • Munpanam: ₹
                                                {Number(plan.down_payment).toLocaleString('en-IN')} • Aadhaar:{' '}
                                                <strong>{plan.aadhaar_number || 'Verified'}</strong> • PAN:{' '}
                                                <strong>{plan.pan_number || 'Verified'}</strong>
                                            </p>
                                        </div>
                                        <span className="pill-badge aqua">
                                            ₹{Number(plan.monthly_emi).toLocaleString('en-IN')} × {plan.tenure_months} Mo
                                        </span>
                                    </div>

                                    <div className="admin-inst-list">
                                        {(plan.installments || []).map((inst) => {
                                            const isPaid = (inst.status || '').toUpperCase() === 'PAID';
                                            return (
                                                <div
                                                    key={inst.id}
                                                    className={`admin-inst-row ${isPaid ? 'is-paid' : ''}`}
                                                >
                                                    <div>
                                                        <strong>Month #{inst.installment_number}</strong> • Due:{' '}
                                                        {new Date(inst.due_date).toLocaleDateString('en-IN')} • ₹
                                                        {Number(inst.amount).toLocaleString('en-IN')}
                                                        {Number(inst.late_fee) > 0 ? ` (+₹${inst.late_fee} Late Fee)` : ''}
                                                        {inst.upi_utr && (
                                                            <span className="utr-pill">UPI UTR: {inst.upi_utr}</span>
                                                        )}
                                                    </div>

                                                    <div className="admin-inst-row__btns">
                                                        {isPaid ? (
                                                            inst.admin_acknowledged ? (
                                                                <span className="pill-badge green">
                                                                    <CheckCircle2 size={14} /> Got It Verified ✓
                                                                </span>
                                                            ) : (
                                                                <>
                                                                    <button
                                                                        type="button"
                                                                        className="btn-primary"
                                                                        onClick={() => handleAcknowledgeUpi(inst.id, true)}
                                                                    >
                                                                        <CheckCircle2 size={15} /> Got It ✓
                                                                    </button>
                                                                    <button
                                                                        type="button"
                                                                        className="btn-outline"
                                                                        onClick={() => handleAcknowledgeUpi(inst.id, false)}
                                                                    >
                                                                        <RotateCcw size={15} /> Revert
                                                                    </button>
                                                                </>
                                                            )
                                                        ) : (
                                                            <>
                                                                <button
                                                                    type="button"
                                                                    className="btn-cta"
                                                                    onClick={() => handleMarkCash(inst.id, false)}
                                                                >
                                                                    <Banknote size={15} /> Close Cash
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    className="btn-outline"
                                                                    onClick={() => handleMarkCash(inst.id, true)}
                                                                >
                                                                    Close +₹200 Late
                                                                </button>
                                                            </>
                                                        )}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            ))
                        )}
                    </section>
                )}

                {/* TAB 4: PRODUCTS & STOCK */}
                {activeTab === 'products' && (
                    <section className="admin-section admin-products-grid">
                        <form className="admin-card-box admin-promote-form" onSubmit={handleAddProduct}>
                            <h3>Add New Store Product</h3>
                            <label>
                                <span>Product Name</span>
                                <input
                                    type="text"
                                    placeholder="e.g. Samsung 32-inch Smart LED TV"
                                    value={productForm.name}
                                    onChange={(e) => setProductForm((p) => ({ ...p, name: e.target.value }))}
                                    required
                                />
                            </label>

                            <div className="two-col">
                                <label>
                                    <span>Category</span>
                                    <select
                                        value={productForm.category}
                                        onChange={(e) => setProductForm((p) => ({ ...p, category: e.target.value }))}
                                    >
                                        <option value="TV">TV</option>
                                        <option value="STABILIZER">STABILIZER</option>
                                        <option value="UNIVERSAL_REMOTE">UNIVERSAL_REMOTE</option>
                                        <option value="REMOTE">REMOTE</option>
                                        <option value="ACCESSORY">ACCESSORY</option>
                                    </select>
                                </label>

                                <label>
                                    <span>Brand</span>
                                    <input
                                        type="text"
                                        placeholder="Samsung / LG / V-Guard"
                                        value={productForm.brand}
                                        onChange={(e) => setProductForm((p) => ({ ...p, brand: e.target.value }))}
                                    />
                                </label>
                            </div>

                            <div className="two-col">
                                <label>
                                    <span>Selling Price (₹)</span>
                                    <input
                                        type="number"
                                        min={50}
                                        value={productForm.price}
                                        onChange={(e) => setProductForm((p) => ({ ...p, price: e.target.value }))}
                                        required
                                    />
                                </label>

                                <label>
                                    <span>Stock Qty</span>
                                    <input
                                        type="number"
                                        min={0}
                                        value={productForm.stock}
                                        onChange={(e) => setProductForm((p) => ({ ...p, stock: e.target.value }))}
                                        required
                                    />
                                </label>
                            </div>

                            <label>
                                <span>Product Image (Upload to Cloudinary)</span>
                                <div className="upload-row">
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={(e) => handleCloudinaryUpload(e.target.files?.[0])}
                                    />
                                    {uploadingImg && <span>Uploading...</span>}
                                </div>
                                {productForm.image_url && (
                                    <small className="uploaded-ok">Image ready: {productForm.image_url}</small>
                                )}
                            </label>

                            <label>
                                <span>Description (1-Year Warranty &amp; Specs)</span>
                                <textarea
                                    rows={2}
                                    value={productForm.description}
                                    onChange={(e) => setProductForm((p) => ({ ...p, description: e.target.value }))}
                                />
                            </label>

                            <button type="submit" className="btn-cta">
                                <Plus size={18} /> Add Product
                            </button>
                        </form>

                        <div className="admin-card-box">
                            <h3>Current Store Catalog</h3>
                            <div className="admin-prod-list">
                                {products.map((p) => (
                                    <div key={p.id} className="admin-prod-row">
                                        <div>
                                            <strong>{p.name}</strong>
                                            <span>
                                                {p.category} • ₹{Number(p.price).toLocaleString('en-IN')}
                                            </span>
                                        </div>
                                        <div className="admin-prod-row__controls">
                                            <input
                                                type="number"
                                                min={0}
                                                defaultValue={p.stock}
                                                onBlur={(e) => handleStockUpdate(p.id, e.target.value)}
                                                title="Edit stock & click outside to save"
                                            />
                                            <button
                                                type="button"
                                                className="del-btn"
                                                onClick={() => handleDeleteProduct(p.id)}
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </section>
                )}
            </div>
        </div>
    );
};

export default AdminDashboardPage;