import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { accountApi } from '../api/accountApi';
import { transactionApi } from '../api/transactionApi';

const AccountDetailPage = () => {
    const { number } = useParams();
    const [account, setAccount] = useState(null);
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Manual search support if not routing via param
    const [searchNumber, setSearchNumber] = useState(number || '');

    const fetchAccountDetails = useCallback(async (accNum) => {
        setLoading(true);
        setError('');
        try {
            const accData = await accountApi.getAccount(accNum);
            setAccount(accData);

            const historyData = await transactionApi.history(accNum);
            if (Array.isArray(historyData)) {
                setTransactions(historyData.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)));
            }
        } catch (err) {
            const errMsg = typeof err.response?.data === 'string' ? err.response.data : '';
            if (err.response?.status === 403 || errMsg.includes('own account')) {
                setError("You can only view your own account.");
            } else {
                setError(`Failed to load account ${accNum}.`);
            }
            setAccount(null);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (number) fetchAccountDetails(number);
        else setLoading(false);
    }, [number, fetchAccountDetails]);

    const handleSearch = (e) => {
        e.preventDefault();
        if (searchNumber) fetchAccountDetails(searchNumber);
    };

    return (
        <div className="animate-fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h1>Account Details</h1>
            </div>

            <div className="card glass-panel mb-8">
                <form onSubmit={handleSearch} className="flex gap-4">
                    <input
                        type="text"
                        className="form-input flex-1"
                        placeholder="Enter Account Number (e.g. ACC177...)"
                        value={searchNumber}
                        onChange={(e) => setSearchNumber(e.target.value)}
                    />
                    <button type="submit" className="btn btn-primary" disabled={loading}>Search</button>
                </form>
            </div>

            {loading && <p>Loading account details...</p>}
            {error && <div className="alert alert-error">{error}</div>}

            {account && !loading && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                    <div className="card glass-panel" style={{ borderTop: '4px solid var(--primary-color)' }}>
                        <h3 style={{ fontSize: '1rem', color: 'var(--text-secondary)' }}>Balance</h3>
                        <p style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'var(--text-primary)', margin: '0.5rem 0' }}>
                            ${Number(account.balance).toFixed(2)}
                        </p>
                        <div className={`badge badge-${account.status === 'ACTIVE' ? 'success' : 'danger'}`}>
                            {account.status}
                        </div>
                    </div>

                    <div className="card glass-panel">
                        <h3 style={{ fontSize: '1rem', color: 'var(--text-secondary)' }}>Account Info</h3>
                        <div className="mt-4">
                            <p><strong>Number:</strong> {account.accountNumber}</p>
                            <p><strong>Type:</strong> <span className="badge badge-primary">{account.accountType}</span></p>
                            <p><strong>Owner:</strong> {account.username}</p>
                        </div>
                    </div>
                </div>
            )}

            {account && !loading && (
                <div className="card glass-panel">
                    <h2 className="mb-4">Transaction History</h2>

                    {transactions.length === 0 ? (
                        <p>No transactions found for this account.</p>
                    ) : (
                        <div style={{ overflowX: 'auto' }}>
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th>Date</th>
                                        <th>Type</th>
                                        <th>Amount</th>
                                        <th>From</th>
                                        <th>To</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {transactions.map(tx => (
                                        <tr key={tx.id}>
                                            <td>{new Date(tx.timestamp).toLocaleString()}</td>
                                            <td>
                                                <span className={`badge badge-${tx.type === 'CREDIT' || tx.type === 'DEPOSIT' ? 'success' :
                                                    tx.type === 'DEBIT' || tx.type === 'WITHDRAW' ? 'danger' : 'primary'
                                                    }`}>
                                                    {tx.type}
                                                </span>
                                            </td>
                                            <td style={{
                                                color: tx.type === 'CREDIT' || tx.type === 'DEPOSIT' || (tx.toAccount === account.accountNumber && tx.type === 'TRANSFER') ? 'var(--success-color)' :
                                                    tx.type === 'DEBIT' || tx.type === 'WITHDRAW' || (tx.fromAccount === account.accountNumber && tx.type === 'TRANSFER') ? 'var(--danger-color)' : 'inherit',
                                                fontWeight: '600'
                                            }}>
                                                {tx.type === 'CREDIT' || tx.type === 'DEPOSIT' || (tx.toAccount === account.accountNumber && tx.type === 'TRANSFER') ? '+' : '-'}
                                                ${Number(tx.amount).toFixed(2)}
                                            </td>
                                            <td>{tx.fromAccount || '-'}</td>
                                            <td>{tx.toAccount || '-'}</td>
                                            <td>{tx.status}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default AccountDetailPage;
