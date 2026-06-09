import { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContextDef';
import { userApi } from '../api/userApi';
import { accountApi } from '../api/accountApi';

const DashboardPage = () => {
    const { user } = useContext(AuthContext);
    const [profile, setProfile] = useState(null);
    const [accounts, setAccounts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Create Account State
    const [showCreate, setShowCreate] = useState(false);
    const [accountType, setAccountType] = useState('SAVINGS');
    const [creating, setCreating] = useState(false);

    const fetchAccounts = async () => {
        try {
            const data = await accountApi.getAccountsByUsername(user.username);
            setAccounts(data);
        } catch {
            // Accounts may not exist yet
            setAccounts([]);
        }
    };

    useEffect(() => {
        let isMounted = true;
        const loadData = async () => {
            try {
                const profileData = await userApi.getProfile(user.username);
                if (isMounted) setProfile(profileData);
            } catch (err) {
                if (isMounted) {
                    if (err.response?.status === 404) {
                        setProfile({ promptCreate: true });
                    } else {
                        setError('Failed to load profile data.');
                    }
                }
            }

            try {
                const accountData = await accountApi.getAccountsByUsername(user.username);
                if (isMounted) setAccounts(accountData);
            } catch {
                if (isMounted) setAccounts([]);
            }

            if (isMounted) setLoading(false);
        };

        loadData();
        return () => { isMounted = false; };
    }, [user.username]);

    const handleCreateAccount = async (e) => {
        e.preventDefault();
        setCreating(true);
        try {
            await accountApi.createAccount(accountType);
            setShowCreate(false);
            // Refresh accounts list
            await fetchAccounts();
        } catch {
            alert('Failed to create account.');
        } finally {
            setCreating(false);
        }
    };

    if (loading) return <div className="animate-fade-in" style={{ padding: '2rem' }}>Loading dashboard...</div>;

    return (
        <div className="animate-fade-in">
            <h1 className="mb-2">Dashboard</h1>
            <p className="mb-8">Welcome back, {user.username}</p>

            {error && <div className="alert alert-error">{error}</div>}

            {profile?.promptCreate ? (
                <div className="card glass-panel mb-8" style={{ borderLeft: '4px solid var(--primary-color)' }}>
                    <h3>Profile Incomplete</h3>
                    <p>Please complete your profile information to get the most out of SmartBank.</p>
                    <Link to="/profile" className="btn btn-primary mt-4">Complete Profile</Link>
                </div>
            ) : profile && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                    <div className="card glass-panel">
                        <h3 style={{ color: 'var(--text-secondary)', fontSize: '1rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>User Details</h3>
                        <div className="mt-4">
                            <p><strong>Name:</strong> {profile?.fullName}</p>
                            <p><strong>Email:</strong> {profile?.email}</p>
                            <p><strong>Phone:</strong> {profile?.phone}</p>
                        </div>
                    </div>
                </div>
            )}

            <div className="card glass-panel mb-8">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                    <h2 style={{ marginBottom: 0 }}>Your Accounts</h2>
                    <button
                        className="btn btn-primary"
                        onClick={() => setShowCreate(!showCreate)}
                    >
                        {showCreate ? 'Cancel' : '+ Open New Account'}
                    </button>
                </div>

                {showCreate && (
                    <form onSubmit={handleCreateAccount} className="mb-6" style={{ padding: '1rem', borderRadius: '0.5rem', backgroundColor: 'rgba(255,255,255,0.05)' }}>
                        <div className="flex gap-4 items-center">
                            <select
                                className="form-select"
                                value={accountType}
                                onChange={(e) => setAccountType(e.target.value)}
                                style={{ width: 'auto' }}
                            >
                                <option value="SAVINGS">Savings Account</option>
                                <option value="CURRENT">Current Account</option>
                            </select>
                            <button type="submit" className="btn btn-success" disabled={creating}>
                                {creating ? 'Creating...' : 'Confirm'}
                            </button>
                        </div>
                    </form>
                )}

                {accounts.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
                        <p style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>No accounts yet</p>
                        <p style={{ fontSize: '0.875rem' }}>Click "+ Open New Account" above to get started.</p>
                    </div>
                ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
                        {accounts.map(acc => (
                            <Link
                                key={acc.accountNumber}
                                to={`/accounts/${acc.accountNumber}`}
                                style={{ textDecoration: 'none', color: 'inherit' }}
                            >
                                <div className="card" style={{ borderTop: `3px solid ${acc.accountType === 'SAVINGS' ? 'var(--primary-color)' : 'var(--success-color)'}`, cursor: 'pointer' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                                        <span className={`badge badge-${acc.accountType === 'SAVINGS' ? 'primary' : 'success'}`}>
                                            {acc.accountType}
                                        </span>
                                        <span className={`badge badge-${acc.status === 'ACTIVE' ? 'success' : 'danger'}`}>
                                            {acc.status}
                                        </span>
                                    </div>
                                    <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>{acc.accountNumber}</p>
                                    <p style={{ fontSize: '1.75rem', fontWeight: 'bold', color: 'var(--text-primary)', margin: 0 }}>
                                        ${Number(acc.balance).toFixed(2)}
                                    </p>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default DashboardPage;
