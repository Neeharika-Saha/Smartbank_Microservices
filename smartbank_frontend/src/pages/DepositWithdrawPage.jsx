import { useState } from 'react';
import { transactionApi } from '../api/transactionApi';

const DepositWithdrawPage = () => {
    const [formData, setFormData] = useState({ accountNumber: '', amount: '', type: 'DEPOSIT' });
    const [loading, setLoading] = useState(false);
    const [msg, setMsg] = useState({ text: '', type: '' });

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMsg({ text: '', type: '' });
        setLoading(true);

        try {
            if (formData.type === 'DEPOSIT') {
                await transactionApi.deposit(formData.accountNumber, formData.amount);
                setMsg({ text: `Successfully deposited $${formData.amount} to ${formData.accountNumber}`, type: 'success' });
            } else {
                await transactionApi.withdraw(formData.accountNumber, formData.amount);
                setMsg({ text: `Successfully withdrew $${formData.amount} from ${formData.accountNumber}`, type: 'success' });
            }
            setFormData({ ...formData, amount: '' }); // keep account num for ease
        } catch (err) {
            const errMsg = typeof err.response?.data === 'string'
                ? err.response.data
                : `Failed to ${formData.type.toLowerCase()}`;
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
                <h2 className="mb-6">Deposit & Withdraw</h2>

                {msg.text && (
                    <div className={`alert alert-${msg.type}`}>
                        {msg.text}
                    </div>
                )}

                <div className="flex gap-4 mb-6">
                    <button
                        type="button"
                        className={`flex-1 btn ${formData.type === 'DEPOSIT' ? 'btn-success' : ''}`}
                        onClick={() => setFormData({ ...formData, type: 'DEPOSIT' })}
                        style={{
                            opacity: formData.type === 'DEPOSIT' ? 1 : 0.5,
                            border: formData.type === 'DEPOSIT' ? '1px solid var(--success-color)' : '1px solid var(--border-color)'
                        }}
                    >
                        Deposit
                    </button>
                    <button
                        type="button"
                        className={`flex-1 btn ${formData.type === 'WITHDRAW' ? 'btn-danger' : ''}`}
                        onClick={() => setFormData({ ...formData, type: 'WITHDRAW' })}
                        style={{
                            opacity: formData.type === 'WITHDRAW' ? 1 : 0.5,
                            border: formData.type === 'WITHDRAW' ? '1px solid var(--danger-color)' : '1px solid var(--border-color)'
                        }}
                    >
                        Withdraw
                    </button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label">Account Number</label>
                        <input
                            type="text"
                            name="accountNumber"
                            className="form-input"
                            value={formData.accountNumber}
                            onChange={handleChange}
                            placeholder="e.g. ACC177..."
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
                        className={`btn btn-full ${formData.type === 'DEPOSIT' ? 'btn-success' : 'btn-danger'}`}
                        disabled={loading}
                    >
                        {loading ? 'Processing...' : `Confirm ${formData.type}`}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default DepositWithdrawPage;
