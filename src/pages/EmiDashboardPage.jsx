import { useState, useEffect, useCallback } from 'react';
import {
    ShieldCheck,
    QrCode,
    CheckCircle2,
    Clock,
    AlertTriangle,
    Copy,
    MessageCircle,
    Smartphone,
    AlertCircle,
} from 'lucide-react';
import axiosClient, { getErrorMessage } from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';
import './EmiDashboardPage.scss';

const EmiDashboardPage = () => {
    const { user } = useAuth();
    const [plans, setPlans] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Selected installment to pay via UPI QR
    const [payingInst, setPayingInst] = useState(null);
    const [upiUtr, setUpiUtr] = useState('');
    const [submittingUtr, setSubmittingUtr] = useState(false);
    const [utrError, setUtrError] = useState('');
    const [paidReceipt, setPaidReceipt] = useState(null);
    const [copiedUpi, setCopiedUpi] = useState(false);

    const shopUpiId = import.meta.env.VITE_SHOP_UPI_ID || '9600751229@okaxis';
    const shopWhatsapp = import.meta.env.VITE_SHOP_WHATSAPP || '919600751229';

    const loadMyEmi = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const res = await axiosClient.get('/emi/my');
            const list = Array.isArray(res.data) ? res.data : res.data?.plans || [];
            setPlans(list);
        } catch (err) {
            setError(getErrorMessage(err, 'Unable to load your TV EMI schedule.'));
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadMyEmi();
    }, [loadMyEmi]);

    const isPastDue = (inst) => {
        if ((inst.status || '').toUpperCase() === 'PAID') return false;
        const due = new Date(inst.due_date);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return due < today;
    };

    const getPayableAmount = (inst) => {
        const base = Number(inst.amount || 0);
        const late =
            Number(inst.late_fee || 0) > 0 ? Number(inst.late_fee) : isPastDue(inst) ? 200 : 0;
        return { base, late, total: base + late };
    };

    const handleCopyUpi = () => {
        navigator.clipboard?.writeText(shopUpiId);
        setCopiedUpi(true);
        setTimeout(() => setCopiedUpi(false), 2000);
    };

    const handleSubmitUtr = async (e) => {
        e.preventDefault();
        const cleanedUtr = upiUtr.trim();
        if (cleanedUtr.length < 8) {
            setUtrError('Please enter your valid 12-digit UPI Transaction ID / UTR number.');
            return;
        }

        setSubmittingUtr(true);
        setUtrError('');
        try {
            const { total } = getPayableAmount(payingInst);
            await axiosClient.post(`/emi/installments/${payingInst.id}/submit-upi`, {
                upi_utr: cleanedUtr,
            });

            setPaidReceipt({
                installmentNumber: payingInst.installment_number,
                tvName: payingInst.tvName,
                amount: total,
                utr: cleanedUtr,
            });
            setPayingInst(null);
            setUpiUtr('');
            await loadMyEmi();
        } catch (err) {
            setUtrError(getErrorMessage(err, 'Could not submit UPI UTR. Please try again.'));
        } finally {
            setSubmittingUtr(false);
        }
    };

    const buildWhatsAppLink = (receipt) => {
        const msg = encodeURIComponent(
            `Vanakkam Samy Electronics! EMI Payment Completed.\nName: ${user?.name}\nMobile: ${user?.phone || ''}\nTV: ${receipt.tvName}\nInstallment: Month #${receipt.installmentNumber}\nPaid Amount: ₹${receipt.amount}\nUPI UTR: ${receipt.utr}`
        );
        return `https://wa.me/${shopWhatsapp}?text=${msg}`;
    };

    return (
        <div className="emi-page">
            <div className="container">
                <div className="emi-page__header">
                    <div>
                        <span className="pill-badge aqua">
                            <ShieldCheck size={15} /> Verified EMI Member • 1-Year Warranty Active
                        </span>
                        <h1>My TV EMI Dashboard</h1>
                        <p>
                            0% extra interest TV EMI plan. Pay monthly via Shop UPI QR / GPay (
                            <strong>9600751229</strong>) and submit your UTR for instant green confirmation.
                        </p>
                    </div>
                </div>

                {/* INSTANT WHATSAPP SHARE BANNER AFTER PAYMENT */}
                {paidReceipt && (
                    <div className="emi-receipt-banner">
                        <div className="emi-receipt-banner__left">
                            <CheckCircle2 size={32} />
                            <div>
                                <strong>
                                    Month #{paidReceipt.installmentNumber} Marked PAID! (UTR: {paidReceipt.utr})
                                </strong>
                                <p>
                                    Email alert sent to Samy Electronics. Tap below to send your GPay receipt on
                                    WhatsApp (9600751229).
                                </p>
                            </div>
                        </div>
                        <a
                            href={buildWhatsAppLink(paidReceipt)}
                            target="_blank"
                            rel="noreferrer"
                            className="btn-whatsapp"
                        >
                            <MessageCircle size={18} /> Send Receipt on WhatsApp
                        </a>
                    </div>
                )}

                {loading ? (
                    <div className="emi-page__state">
                        <div className="spinner" />
                        <p>Loading your EMI schedule...</p>
                    </div>
                ) : error ? (
                    <div className="emi-page__state is-error">
                        <AlertCircle size={28} />
                        <p>{error}</p>
                    </div>
                ) : plans.length === 0 ? (
                    <div className="emi-page__state">
                        <ShieldCheck size={38} />
                        <h3>No Active TV EMI Plans Found</h3>
                        <p>Visit Samy Electronics, Chinnaru in person to activate a 4 or 6 month TV EMI plan.</p>
                    </div>
                ) : (
                    plans.map((plan) => {
                        const installments = plan.installments || [];
                        const paidCount = installments.filter(
                            (i) => (i.status || '').toUpperCase() === 'PAID'
                        ).length;

                        return (
                            <section key={plan.id} className="emi-plan-card">
                                <div className="emi-plan-card__summary">
                                    <div>
                                        <span className="pill-badge green">
                                            {paidCount} / {plan.tenure_months} Months Paid
                                        </span>
                                        <h2>{plan.product_name || 'LED / Smart TV'}</h2>
                                        <p>
                                            TV Price: <strong>₹{Number(plan.total_price).toLocaleString('en-IN')}</strong>{' '}
                                            • Down Payment Paid:{' '}
                                            <strong>₹{Number(plan.down_payment).toLocaleString('en-IN')}</strong> •
                                            Balance:{' '}
                                            <strong>₹{Number(plan.principal_amount).toLocaleString('en-IN')}</strong>
                                        </p>
                                    </div>

                                    <div className="emi-plan-card__monthly">
                                        <span>Monthly Installment (0% Interest)</span>
                                        <strong>₹{Number(plan.monthly_emi).toLocaleString('en-IN')} / mo</strong>
                                        <small>₹200 late fee applies if paid after due date</small>
                                    </div>
                                </div>

                                <div className="installments-grid">
                                    {installments.map((inst) => {
                                        const isPaid = (inst.status || '').toUpperCase() === 'PAID';
                                        const overdue = isPastDue(inst);
                                        const { base, late, total } = getPayableAmount(inst);

                                        return (
                                            <div
                                                key={inst.id}
                                                className={`inst-card ${isPaid ? 'is-paid' : overdue ? 'is-overdue' : ''}`}
                                            >
                                                <div className="inst-card__top">
                                                    <span className="inst-card__month">
                                                        Month #{inst.installment_number}
                                                    </span>
                                                    {isPaid ? (
                                                        <span className="pill-badge green">
                                                            <CheckCircle2 size={14} /> PAID
                                                        </span>
                                                    ) : overdue ? (
                                                        <span className="pill-badge danger">
                                                            <AlertTriangle size={14} /> OVERDUE (+₹200)
                                                        </span>
                                                    ) : (
                                                        <span className="pill-badge orange">
                                                            <Clock size={14} /> DUE
                                                        </span>
                                                    )}
                                                </div>

                                                <div className="inst-card__amount">
                                                    <strong>₹{total.toLocaleString('en-IN')}</strong>
                                                    {late > 0 && (
                                                        <small>
                                                            (₹{base.toLocaleString('en-IN')} + ₹{late} late fee)
                                                        </small>
                                                    )}
                                                </div>

                                                <p className="inst-card__due">
                                                    Due Date:{' '}
                                                    <strong>
                                                        {new Date(inst.due_date).toLocaleDateString('en-IN', {
                                                            day: '2-digit',
                                                            month: 'short',
                                                            year: 'numeric',
                                                        })}
                                                    </strong>
                                                </p>

                                                {isPaid ? (
                                                    <div className="inst-card__paid-meta">
                                                        <span>
                                                            Mode: <strong>{inst.payment_mode || 'UPI'}</strong>
                                                            {inst.upi_utr ? ` • UTR: ${inst.upi_utr}` : ''}
                                                        </span>
                                                        {inst.upi_utr && (
                                                            <a
                                                                href={buildWhatsAppLink({
                                                                    installmentNumber: inst.installment_number,
                                                                    tvName: plan.product_name || 'TV',
                                                                    amount: total,
                                                                    utr: inst.upi_utr,
                                                                })}
                                                                target="_blank"
                                                                rel="noreferrer"
                                                                className="inst-card__wa-link"
                                                            >
                                                                <MessageCircle size={14} /> Share on WhatsApp
                                                            </a>
                                                        )}
                                                    </div>
                                                ) : (
                                                    <button
                                                        type="button"
                                                        className="btn-cta inst-card__pay-btn"
                                                        onClick={() => {
                                                            setPayingInst({ ...inst, tvName: plan.product_name || 'TV' });
                                                            setUpiUtr('');
                                                            setUtrError('');
                                                        }}
                                                    >
                                                        <QrCode size={17} /> Pay via UPI QR / GPay
                                                    </button>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </section>
                        );
                    })
                )}
            </div>

            {/* DIRECT UPI QR + UTR SUBMISSION MODAL */}
            {payingInst && (() => {
                const { base, late, total } = getPayableAmount(payingInst);
                const upiUri = `upi://pay?pa=${shopUpiId}&pn=${encodeURIComponent(
                    'Samy Electronics'
                )}&am=${total}&cu=INR&tn=${encodeURIComponent(
                    `EMI-Month-${payingInst.installment_number}`
                )}`;
                const qrImgUrl = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(
                    upiUri
                )}`;

                return (
                    <div className="upi-modal-backdrop" onClick={() => setPayingInst(null)}>
                        <div className="upi-modal" onClick={(e) => e.stopPropagation()}>
                            <h3>
                                Pay Month #{payingInst.installment_number} — ₹{total.toLocaleString('en-IN')}
                            </h3>
                            {late > 0 && (
                                <p className="upi-modal__late-note">
                                    Includes ₹{base.toLocaleString('en-IN')} EMI + ₹{late} Late Fee (past due date)
                                </p>
                            )}

                            <div className="upi-modal__qr-box">
                                <img src={qrImgUrl} alt="Samy Electronics UPI QR Code" />
                                <p>Scan with GPay, PhonePe, or Paytm</p>
                            </div>

                            <div className="upi-modal__number-box">
                                <div>
                                    <span>
                                        <Smartphone size={15} /> GPay Mobile: <strong>9600751229</strong>
                                    </span>
                                    <small>UPI ID: {shopUpiId}</small>
                                </div>
                                <button type="button" className="btn-outline" onClick={handleCopyUpi}>
                                    <Copy size={15} /> {copiedUpi ? 'Copied!' : 'Copy UPI'}
                                </button>
                            </div>

                            {utrError && <div className="upi-modal__error">{utrError}</div>}

                            <form onSubmit={handleSubmitUtr} className="upi-modal__form">
                                <label>
                                    <span>Enter 12-Digit UPI Transaction ID / UTR Number</span>
                                    <input
                                        type="text"
                                        placeholder="e.g. 434512987654"
                                        value={upiUtr}
                                        onChange={(e) => setUpiUtr(e.target.value)}
                                        required
                                    />
                                </label>

                                <div className="upi-modal__btns">
                                    <button
                                        type="button"
                                        className="btn-outline"
                                        onClick={() => setPayingInst(null)}
                                    >
                                        Cancel
                                    </button>
                                    <button type="submit" className="btn-cta" disabled={submittingUtr}>
                                        {submittingUtr ? 'Confirming...' : 'I Have Paid — Mark Green'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                );
            })()}
        </div>
    );
};

export default EmiDashboardPage;