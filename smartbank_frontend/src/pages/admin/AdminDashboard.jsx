import { useState } from 'react';
import { userApi } from '../../api/userApi';
import { accountApi } from '../../api/accountApi';
import api from '../../api/axiosInstance'; // Direct access for custom requests if needed

const AdminDashboard = () => {
    const [searchUser, setSearchUser] = useState('');
    const [foundProfile, setFoundProfile] = useState(null);
    const [userAccounts, setUserAccounts] = useState([]);

    const [accountReq, setAccountReq] = useState({ username: '', type: 'SAVINGS' });
    const [msg, setMsg] = useState({ text: '', type: '' });

    const handleSearchUser = async (e) => {
        e.preventDefault();
        try {
            const data = await userApi.getProfile(searchUser);
            setFoundProfile(data);
            setAccountReq({ ...accountReq, username: data.username });
            setMsg({ text: '', type: '' });

            // Fetch active bank accounts
            const accounts = await accountApi.getAccountsByUsername(data.username);
            setUserAccounts(accounts);
        } catch {
            setFoundProfile(null);
            setUserAccounts([]);
            setMsg({ text: 'User not found', type: 'error' });
        }
    };

    const handleCreateAccountForUser = async (e) => {
        e.preventDefault();
        try {
            await accountApi.createAccount(accountReq.type, accountReq.username);
            setMsg({ text: `Account created for ${accountReq.username}`, type: 'success' });

            // Refresh bank accounts list
            const accounts = await accountApi.getAccountsByUsername(accountReq.username);
            setUserAccounts(accounts);
        } catch {
            setMsg({ text: 'Failed to create account for user', type: 'error' });
        }
    };

    const handleDeleteAccount = async (accountNumber) => {
        if (!window.confirm(`Are you sure you want to delete bank account ${accountNumber}? This action cannot be undone.`)) {
            return;
        }

        try {
            await accountApi.deleteAccount(accountNumber);
            setMsg({ text: `Bank account ${accountNumber} deleted successfully.`, type: 'success' });

            // Refresh bank accounts list
            const accounts = await accountApi.getAccountsByUsername(foundProfile.username);
            setUserAccounts(accounts);
        } catch (err) {
            const errMsg = typeof err.response?.data === 'string'
                ? err.response.data
                : 'Failed to delete bank account';
            setMsg({ text: errMsg, type: 'error' });
        }
    };

    const handleToggleAccountStatus = async (accountNumber, currentStatus) => {
        const newStatus = currentStatus === 'ACTIVE' ? 'BLOCKED' : 'ACTIVE';
        const actionWord = currentStatus === 'ACTIVE' ? 'block' : 'activate';

        if (!window.confirm(`Are you sure you want to ${actionWord} bank account ${accountNumber}?`)) {
            return;
        }

        try {
            await accountApi.updateStatus(accountNumber, newStatus);
            setMsg({ text: `Bank account ${accountNumber} is now ${newStatus}.`, type: 'success' });

            // Refresh bank accounts list
            const accounts = await accountApi.getAccountsByUsername(foundProfile.username);
            setUserAccounts(accounts);
        } catch (err) {
            const errMsg = typeof err.response?.data === 'string'
                ? err.response.data
                : `Failed to ${actionWord} bank account`;
            setMsg({ text: errMsg, type: 'error' });
        }
    };

    return (
        <div className="animate-fade-in">
            <h1 className="mb-6 text-danger">Admin Dashboard</h1>
            {msg.text && <div className={`alert alert-${msg.type}`}>{msg.text}</div>}

            <div className="grid gap-6">
                <div className="card glass-panel" style={{ borderTop: '4px solid var(--danger-color)' }}>
                    <h2 className="mb-4">User Lookup</h2>
                    <form onSubmit={handleSearchUser} className="flex gap-4">
                        <input
                            type="text"
                            className="form-input flex-1"
                            placeholder="Enter exact username"
                            value={searchUser}
                            onChange={(e) => setSearchUser(e.target.value)}
                        />
                        <button type="submit" className="btn btn-primary">Lookup</button>
                    </form>

                    {foundProfile && (
                        <div className="mt-6 p-4 rounded" style={{ backgroundColor: 'rgba(255,255,255,0.05)' }}>
                            <p><strong>Name:</strong> {foundProfile.fullName}</p>
                            <p><strong>Email:</strong> {foundProfile.email}</p>
                            <p><strong>Phone:</strong> {foundProfile.phone}</p>

                            <hr style={{ borderColor: 'var(--border-color)', margin: '1rem 0' }} />

                            <h3 style={{ fontSize: '1rem', marginBottom: '1rem' }}>Admin Action: Open Account</h3>
                            <form onSubmit={handleCreateAccountForUser} className="flex gap-4 items-center mb-6">
                                <select
                                    className="form-select"
                                    value={accountReq.type}
                                    onChange={(e) => setAccountReq({ ...accountReq, type: e.target.value })}
                                    style={{ width: 'auto' }}
                                >
                                    <option value="SAVINGS">SAVINGS</option>
                                    <option value="CURRENT">CURRENT</option>
                                </select>
                                <button type="submit" className="btn btn-danger">Create on behalf of {foundProfile.username}</button>
                            </form>

                            <hr style={{ borderColor: 'var(--border-color)', margin: '1rem 0' }} />

                            {userAccounts.length > 0 ? (
                                <div className="mt-6">
                                    <h3 style={{ fontSize: '1rem', marginBottom: '1.25rem' }}>Active Bank Accounts</h3>
                                    <div style={{ overflowX: 'auto' }}>
                                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                            <thead>
                                                <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                                                    <th style={{ padding: '0.75rem', textAlign: 'left', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Account Number</th>
                                                    <th style={{ padding: '0.75rem', textAlign: 'left', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Type</th>
                                                    <th style={{ padding: '0.75rem', textAlign: 'left', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Balance</th>
                                                    <th style={{ padding: '0.75rem', textAlign: 'left', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Status</th>
                                                    <th style={{ padding: '0.75rem', textAlign: 'center', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Actions</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {userAccounts.map((acc) => (
                                                    <tr key={acc.accountNumber} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                                        <td style={{ padding: '0.75rem', fontSize: '0.9rem' }}>{acc.accountNumber}</td>
                                                        <td style={{ padding: '0.75rem', fontSize: '0.9rem' }}>{acc.accountType}</td>
                                                        <td style={{ padding: '0.75rem', fontSize: '0.9rem' }}>${acc.balance?.toFixed(2)}</td>
                                                        <td style={{ padding: '0.75rem', fontSize: '0.9rem' }}>
                                                            <span style={{
                                                                display: 'inline-block',
                                                                padding: '0.25rem 0.5rem',
                                                                borderRadius: '0.25rem',
                                                                fontSize: '0.75rem',
                                                                fontWeight: 'bold',
                                                                backgroundColor: acc.status === 'ACTIVE' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                                                                color: acc.status === 'ACTIVE' ? '#10b981' : '#ef4444'
                                                            }}>
                                                                {acc.status}
                                                            </span>
                                                        </td>
                                                        <td style={{ padding: '0.75rem', textAlign: 'center' }}>
                                                            <button
                                                                onClick={() => handleToggleAccountStatus(acc.accountNumber, acc.status)}
                                                                style={{
                                                                    padding: '0.35rem 0.75rem',
                                                                    fontSize: '0.75rem',
                                                                    marginRight: '0.5rem',
                                                                    backgroundColor: acc.status === 'ACTIVE' ? '#eab308' : '#10b981',
                                                                    borderColor: acc.status === 'ACTIVE' ? '#eab308' : '#10b981',
                                                                    color: '#000',
                                                                    border: 'none',
                                                                    borderRadius: '4px',
                                                                    fontWeight: 'bold',
                                                                    cursor: 'pointer'
                                                                }}
                                                            >
                                                                {acc.status === 'ACTIVE' ? 'Block' : 'Activate'}
                                                            </button>
                                                            <button
                                                                className="btn btn-danger"
                                                                onClick={() => handleDeleteAccount(acc.accountNumber)}
                                                                style={{ padding: '0.35rem 0.75rem', fontSize: '0.75rem' }}
                                                            >
                                                                Delete
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            ) : (
                                <p className="text-secondary mt-4" style={{ fontStyle: 'italic', fontSize: '0.9rem' }}>
                                    This user has no active bank accounts.
                                </p>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
