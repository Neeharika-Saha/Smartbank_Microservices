import { useState } from 'react';
import { transactionApi } from '../api/transactionApi';

const TransferPage = () => {
    const [formData, setFormData] = useState({ fromAccount: '', toAccount: '', amount: '' });
    const [loading, setLoading] = useState(false);
    const [msg, setMsg] = useState({ text: '', type: '' });

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMsg({ text: '', type: '' });
        setLoading(true);

        try {
            await transactionApi.transfer(formData.fromAccount, formData.toAccount, formData.amount);
            setMsg({ text: `Successfully transferred $${formData.amount} to ${formData.toAccount}`, type: 'success' });
            setFormData({ ...formData, amount: '' }); // keep accounts for ease
        } catch (err) {
            const errMsg = typeof err.response?.data === 'string'
                ? err.response.data
                : 'Transfer failed. Check balances and account numbers.';
            setMsg({
                text: errMsg,
                type: 'error'
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="animate-fade-in" style={{ display: 'flex', justifyContent: 'center' }}>
            <div className="card glass-panel" style={{ width: '100%', maxWidth: '500px' }}>
                <h2 className="mb-6">Transfer Funds</h2>

                {msg.text && (
                    <div className={`alert alert-${msg.type}`}>
                        {msg.text}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label">From Account</label>
                        <input
                            type="text"
                            name="fromAccount"
                            className="form-input"
                            value={formData.fromAccount}
                            onChange={handleChange}
                            placeholder="e.g. ACC177..."
                            required
                        />
                    </div>

                    <div className="form-group mb-6">
                        <label className="form-label">To Account</label>
                        <input
                            type="text"
                            name="toAccount"
                            className="form-input"
                            value={formData.toAccount}
                            onChange={handleChange}
                            placeholder="e.g. ACC188..."
                            required
                        />
                    </div>

                    <div className="form-group mb-8">
                        <label className="form-label">Amount ($)</label>
                        <input
                            type="number"
                            name="amount"
                            className="form-input"
                            value={formData.amount}
                            onChange={handleChange}
                            min="0.01"
                            step="0.01"
                            placeholder="0.00"
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary btn-full"
                        disabled={loading}
                    >
                        {loading ? 'Processing...' : 'Complete Transfer'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default TransferPage;
