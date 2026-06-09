import { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContextDef';
import { userApi } from '../api/userApi';

const HelpPage = () => {
    const { user } = useContext(AuthContext);
    const [profile, setProfile] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        subject: '',
        message: ''
    });

    const [faqOpen, setFaqOpen] = useState({});
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        const loadProfile = async () => {
            if (user && user.username) {
                try {
                    const data = await userApi.getProfile(user.username);
                    setProfile(data);
                    setFormData(prev => ({
                        ...prev,
                        name: data.fullName || user.username,
                        email: data.email || ''
                    }));
                } catch (err) {
                    console.error('Failed to load profile for autofill', err);
                    setFormData(prev => ({
                        ...prev,
                        name: user.username,
                        email: ''
                    }));
                }
            }
        };
        loadProfile();
    }, [user]);

    const toggleFaq = (index) => {
        setFaqOpen(prev => ({
            ...prev,
            [index]: !prev[index]
        }));
    };

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setLoading(true);

        try {
            await userApi.submitSupportRequest(formData);
            setSuccess('Your support request has been successfully submitted. Check your inbox for confirmation!');
            setFormData(prev => ({
                ...prev,
                subject: '',
                message: ''
            }));
        } catch (err) {
            const serverError = err.response?.data;
            setError(typeof serverError === 'string' ? serverError : 'Failed to submit support request. Please try again later.');
        } finally {
            setLoading(false);
        }
    };

    const faqs = [
        {
            q: "How do I open an account?",
            a: "To open a new account, navigate to the Dashboard and click the '+ Open New Account' button. Choose whether you want a Savings or Current account and click confirm."
        },
        {
            q: "How do I deposit or withdraw money?",
            a: "Go to the 'Deposit / Withdraw' section in the sidebar. Select your account, enter the desired amount, and select either 'Credit Account' (for deposits) or 'Debit Account' (for withdrawals)."
        },
        {
            q: "Can I transfer money to other users?",
            a: "Yes! Navigate to the 'Transfer Funds' section. Enter the source account number, the recipient's account number, and the amount to transfer. Transfers are processed instantly."
        },
        {
            q: "What should I do if I forget my password?",
            a: "On the login screen, click 'Forgot Password?'. Enter your registered username, and we will send a 6-digit verification OTP directly to your registered email address. Use this OTP to set a new password."
        },
        {
            q: "Who can I contact for urgent support?",
            a: "Our customer support team is available 24/7. You can submit the contact form on this page, email us at support@smartbank.com, or call our toll-free support line."
        }
    ];

    return (
        <div className="animate-fade-in" style={{ padding: user ? '0' : '2rem', maxWidth: '900px', margin: '0 auto' }}>
            <h1 className="mb-2">Help & Customer Support</h1>
            <p className="mb-8">Have questions or facing issues? Browse our FAQs or contact support below.</p>

            {!user && (
                <div className="mb-6">
                    <Link to="/login" style={{ color: 'var(--primary-color)', textDecoration: 'underline', fontSize: '0.9rem' }}>
                        &larr; Back to Login Page
                    </Link>
                </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '2rem' }}>
                {/* Left Side: FAQs */}
                <div>
                    <h2 className="mb-4">Frequently Asked Questions</h2>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {faqs.map((faq, idx) => (
                            <div 
                                key={idx} 
                                className="card glass-panel" 
                                style={{ 
                                    padding: '1rem 1.25rem', 
                                    cursor: 'pointer',
                                    backgroundColor: faqOpen[idx] ? 'rgba(255,255,255,0.02)' : 'transparent',
                                    borderColor: faqOpen[idx] ? 'var(--primary-color)' : 'var(--glass-border)'
                                }}
                                onClick={() => toggleFaq(idx)}
                            >
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: '500', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                                        <span style={{ color: 'var(--primary-color)' }}>Q:</span> {faq.q}
                                    </h4>
                                    <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                                        {faqOpen[idx] ? '▲' : '▼'}
                                    </span>
                                </div>
                                {faqOpen[idx] && (
                                    <p style={{ marginTop: '0.75rem', marginBottom: 0, fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: '1.4', paddingLeft: '1rem', borderLeft: '2px solid var(--primary-color)' }}>
                                        {faq.a}
                                    </p>
                                )}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Right Side: Contact Form */}
                <div className="card glass-panel" style={{ height: 'fit-content' }}>
                    <h2 className="mb-4">Submit Support Ticket</h2>
                    <p style={{ fontSize: '0.85rem', marginBottom: '1.5rem' }}>Fill in the form details below to email customer support directly.</p>

                    {error && <div className="alert alert-error">{error}</div>}
                    {success && <div className="alert alert-success">{success}</div>}

                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label className="form-label">Name</label>
                            <input
                                type="text"
                                name="name"
                                className="form-input"
                                value={formData.name}
                                onChange={handleChange}
                                placeholder="Your full name"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Email Address</label>
                            <input
                                type="email"
                                name="email"
                                className="form-input"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="Your registered email address"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Subject</label>
                            <input
                                type="text"
                                name="subject"
                                className="form-input"
                                value={formData.subject}
                                onChange={handleChange}
                                placeholder="e.g. Password recovery issue"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Message</label>
                            <textarea
                                name="message"
                                className="form-input"
                                rows={4}
                                value={formData.message}
                                onChange={handleChange}
                                placeholder="Describe your issue or query here..."
                                style={{ resize: 'vertical', minHeight: '100px', fontFamily: 'inherit' }}
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            className="btn btn-primary btn-full mt-2"
                            disabled={loading}
                        >
                            {loading ? 'Submitting ticket...' : 'Send Support Request'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default HelpPage;
