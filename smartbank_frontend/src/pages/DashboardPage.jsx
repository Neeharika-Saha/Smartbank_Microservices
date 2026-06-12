import { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContextDef';
import { userApi } from '../api/userApi';
import { accountApi } from '../api/accountApi';
import { authApi } from '../api/authApi';

const DashboardPage = () => {
    const { user } = useContext(AuthContext);
    const [profile, setProfile] = useState(null);
    const [accounts, setAccounts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Create Account State (for normal users)
    const [showCreate, setShowCreate] = useState(false);
    const [accountType, setAccountType] = useState('SAVINGS');
    const [creating, setCreating] = useState(false);

    // Register User State (for admins)
    const [regData, setRegData] = useState({
        username: '',
        password: '',
        fullName: '',
        email: '',
        phone: '',
        role: 'USER'
    });
    const [regLoading, setRegLoading] = useState(false);
    const [regMsg, setRegMsg] = useState({ text: '', type: '' });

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
        } catch (err) {
            const errorMessage = err.response?.data?.message || err.response?.data || 'Failed to create account.';
            alert(errorMessage);
        } finally {
            setCreating(false);
        }
    };

    const handleRegisterChange = (e) => {
        setRegData({ ...regData, [e.target.name]: e.target.value });
    };

    const handleRegisterUser = async (e) => {
        e.preventDefault();
        setRegLoading(true);
        setRegMsg({ text: '', type: '' });

        const usernameRegex = /^[a-zA-Z0-9_]{3,20}$/;
        if (!usernameRegex.test(regData.username)) {
            setRegMsg({ text: 'Username must be 3-20 characters, containing only letters, numbers, and underscores.', type: 'error' });
            setRegLoading(false);
            return;
        }

        const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]{8,30}$/;
        if (!passwordRegex.test(regData.password)) {
            setRegMsg({ text: 'Password must be 8-30 characters, and contain at least one uppercase, one lowercase, one digit, and one special character.', type: 'error' });
            setRegLoading(false);
            return;
        }

        try {
            // 1. Create credentials (auth-service)
            await authApi.register({
                username: regData.username,
                password: regData.password,
                role: regData.role
            });

            // 2. Create profile details (user-service)
            await userApi.createProfile({
                username: regData.username,
                fullName: regData.fullName,
                email: regData.email,
                phone: regData.phone
            });

            setRegMsg({ text: `Successfully registered ${regData.username} as ${regData.role} and created their profile!`, type: 'success' });
            setRegData({
                username: '',
                password: '',
                fullName: '',
                email: '',
                phone: '',
                role: 'USER'
            });
        } catch (err) {
            const serverError = err.response?.data;
            let errorMsg = 'Failed to register user. Please check if username is already taken.';
            if (typeof serverError === 'string') {
                errorMsg = serverError;
            } else if (serverError && typeof serverError === 'object') {
                errorMsg = serverError.message || errorMsg;
            }
            setRegMsg({ text: errorMsg, type: 'error' });
        } finally {
            setRegLoading(false);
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

            {user.role === 'ADMIN' ? (
                <div className="card glass-panel mb-8" style={{ borderTop: '4px solid var(--danger-color)' }}>
                    <h2 className="mb-4">Register New User / Admin</h2>
                    {regMsg.text && <div className={`alert alert-${regMsg.type} mb-4`}>{regMsg.text}</div>}
                    
                    <form onSubmit={handleRegisterUser}>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
                            <div className="form-group">
                                <label className="form-label">Username</label>
                                <input
                                    type="text"
                                    name="username"
                                    className="form-input"
                                    value={regData.username}
                                    onChange={handleRegisterChange}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Password</label>
                                <input
                                    type="password"
                                    name="password"
                                    className="form-input"
                                    value={regData.password}
                                    onChange={handleRegisterChange}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Full Name</label>
                                <input
                                    type="text"
                                    name="fullName"
                                    className="form-input"
                                    value={regData.fullName}
                                    onChange={handleRegisterChange}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Email</label>
                                <input
                                    type="email"
                                    name="email"
                                    className="form-input"
                                    value={regData.email}
                                    onChange={handleRegisterChange}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Phone</label>
                                <input
                                    type="tel"
                                    name="phone"
                                    className="form-input"
                                    value={regData.phone}
                                    onChange={handleRegisterChange}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Role</label>
                                <select
                                    name="role"
                                    className="form-select"
                                    value={regData.role}
                                    onChange={handleRegisterChange}
                                >
                                    <option value="USER">USER (Client)</option>
                                    <option value="ADMIN">ADMIN (Manager)</option>
                                </select>
                            </div>
                        </div>
                        <button type="submit" className="btn btn-danger" disabled={regLoading}>
                            {regLoading ? 'Registering...' : 'Register User / Admin'}
                        </button>
                    </form>
                </div>
            ) : (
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
                            <div className="flex gap-4 items-center flex-wrap">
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
                                        <p style={{ fontSize: '0.8', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>{acc.accountNumber}</p>
                                        <p style={{ fontSize: '1.75rem', fontWeight: 'bold', color: 'var(--text-primary)', margin: 0 }}>
                                            ${Number(acc.balance).toFixed(2)}
                                        </p>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default DashboardPage;
