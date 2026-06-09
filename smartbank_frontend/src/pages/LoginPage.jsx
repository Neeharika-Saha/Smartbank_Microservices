import { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContextDef';
import { authApi } from '../api/authApi';

const LoginPage = () => {
    const [credentials, setCredentials] = useState({ username: '', password: '' });
    const [forgotUsername, setForgotUsername] = useState('');
    const [resetData, setResetData] = useState({ username: '', otp: '', newPassword: '' });
    
    // views: 'login', 'forgot', 'reset'
    const [view, setView] = useState('login'); 
    
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);

    const { login } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleChange = (e) => {
        setCredentials({ ...credentials, [e.target.name]: e.target.value });
    };

    const handleResetChange = (e) => {
        setResetData({ ...resetData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setLoading(true);

        try {
            const token = await authApi.login(credentials);
            login(token);
            navigate('/dashboard');
        } catch (err) {
            const serverError = err.response?.data;
            if (typeof serverError === 'string') {
                setError(serverError);
            } else if (serverError && typeof serverError === 'object') {
                setError(serverError.message || 'Login failed. Please check your credentials.');
            } else {
                setError('Login failed. Please check your credentials.');
            }
        } finally {
            setLoading(false);
        }
    };

    const handleForgotRequest = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setLoading(true);

        try {
            await authApi.requestOtp(forgotUsername);
            setSuccess('OTP code has been successfully dispatched to your registered email.');
            setResetData({ ...resetData, username: forgotUsername });
            setView('reset');
        } catch (err) {
            const serverError = err.response?.data;
            setError(typeof serverError === 'string' ? serverError : 'Failed to send OTP code.');
        } finally {
            setLoading(false);
        }
    };

    const handleResetSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setLoading(true);

        try {
            await authApi.resetPassword(resetData);
            setSuccess('Your password has been reset successfully. Please login with your new credentials.');
            setView('login');
            setCredentials({ username: resetData.username, password: '' });
            setResetData({ username: '', otp: '', newPassword: '' });
            setForgotUsername('');
        } catch (err) {
            const serverError = err.response?.data;
            setError(typeof serverError === 'string' ? serverError : 'Failed to reset password. Please check the OTP.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 'calc(100vh - 80px)' }}>
            <div className="card glass-panel" style={{ width: '100%', maxWidth: '400px' }}>
                
                {view === 'login' && (
                    <>
                        <h2 className="text-center mb-6">Welcome Back</h2>

                        {error && <div className="alert alert-error">{error}</div>}
                        {success && <div className="alert alert-success">{success}</div>}

                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label className="form-label">Username</label>
                                <input
                                    type="text"
                                    name="username"
                                    className="form-input"
                                    value={credentials.username}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="form-group mb-4">
                                <label className="form-label">Password</label>
                                <input
                                    type="password"
                                    name="password"
                                    className="form-input"
                                    value={credentials.password}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="mb-6 text-right">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setError('');
                                        setSuccess('');
                                        setView('forgot');
                                    }}
                                    style={{
                                        background: 'none',
                                        border: 'none',
                                        color: 'var(--text-secondary)',
                                        fontSize: '0.85rem',
                                        textDecoration: 'underline',
                                        cursor: 'pointer',
                                        padding: 0
                                    }}
                                >
                                    Forgot Password?
                                </button>
                            </div>

                            <button
                                type="submit"
                                className="btn btn-primary btn-full"
                                disabled={loading}
                            >
                                {loading ? 'Authenticating...' : 'Secure Login'}
                            </button>
                        </form>

                        <p className="text-center mt-6" style={{ fontSize: '0.875rem' }}>
                            Don't have an account? <Link to="/register" style={{ color: 'var(--primary-color)' }}>Register here</Link>
                        </p>
                        <p className="text-center mt-2" style={{ fontSize: '0.875rem' }}>
                            Having trouble? <Link to="/help" style={{ color: 'var(--primary-color)' }}>Contact Customer Support</Link>
                        </p>
                    </>
                )}

                {view === 'forgot' && (
                    <>
                        <h2 className="text-center mb-6">Forgot Password</h2>
                        <p className="text-secondary mb-6 text-center" style={{ fontSize: '0.9rem' }}>
                            Enter your username below. We will lookup your profile and send a verification OTP to your registered email address.
                        </p>

                        {error && <div className="alert alert-error">{error}</div>}

                        <form onSubmit={handleForgotRequest}>
                            <div className="form-group mb-6">
                                <label className="form-label">Username</label>
                                <input
                                    type="text"
                                    className="form-input"
                                    value={forgotUsername}
                                    onChange={(e) => setForgotUsername(e.target.value)}
                                    placeholder="Enter username"
                                    required
                                />
                            </div>

                            <button
                                type="submit"
                                className="btn btn-primary btn-full mb-4"
                                disabled={loading}
                            >
                                {loading ? 'Requesting OTP...' : 'Send Verification OTP'}
                            </button>

                            <button
                                type="button"
                                className="btn btn-full"
                                onClick={() => {
                                    setError('');
                                    setView('login');
                                }}
                                style={{ backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-color)' }}
                            >
                                Back to Login
                            </button>
                        </form>
                    </>
                )}

                {view === 'reset' && (
                    <>
                        <h2 className="text-center mb-6">Reset Password</h2>
                        {success && <div className="alert alert-success">{success}</div>}
                        {error && <div className="alert alert-error">{error}</div>}

                        <form onSubmit={handleResetSubmit}>
                            <div className="form-group">
                                <label className="form-label">Username</label>
                                <input
                                    type="text"
                                    name="username"
                                    className="form-input"
                                    value={resetData.username}
                                    onChange={handleResetChange}
                                    readOnly
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label className="form-label">Verification OTP</label>
                                <input
                                    type="text"
                                    name="otp"
                                    className="form-input"
                                    placeholder="Enter 6-digit OTP code"
                                    value={resetData.otp}
                                    onChange={handleResetChange}
                                    maxLength={6}
                                    required
                                />
                            </div>

                            <div className="form-group mb-6">
                                <label className="form-label">New Password</label>
                                <input
                                    type="password"
                                    name="newPassword"
                                    className="form-input"
                                    placeholder="Enter new secure password"
                                    value={resetData.newPassword}
                                    onChange={handleResetChange}
                                    required
                                />
                                <small className="text-secondary mt-1 block" style={{ fontSize: '0.75rem', lineHeight: '1.2' }}>
                                    Password must contain at least 8 chars, 1 uppercase, 1 lowercase, 1 number, and 1 special char.
                                </small>
                            </div>

                            <button
                                type="submit"
                                className="btn btn-primary btn-full mb-4"
                                disabled={loading}
                            >
                                {loading ? 'Resetting Password...' : 'Reset Password'}
                            </button>

                            <button
                                type="button"
                                className="btn btn-full"
                                onClick={() => {
                                    setError('');
                                    setSuccess('');
                                    setView('login');
                                }}
                                style={{ backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-color)' }}
                            >
                                Cancel & Login
                            </button>
                        </form>
                    </>
                )}
            </div>
        </div>
    );
};

export default LoginPage;
