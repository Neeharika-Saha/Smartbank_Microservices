import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authApi } from '../api/authApi';

const RegisterPage = () => {
    const [credentials, setCredentials] = useState({ username: '', password: '' });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    const handleChange = (e) => {
        setCredentials({ ...credentials, [e.target.name]: e.target.value });
    };

    const validate = () => {
        const usernameRegex = /^[a-zA-Z0-9_]{3,20}$/;
        if (!usernameRegex.test(credentials.username)) {
            setError('Username must be between 3 and 20 characters, containing only letters, numbers, and underscores.');
            return false;
        }

        const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]{8,30}$/;
        if (!passwordRegex.test(credentials.password)) {
            setError('Password must be between 8 and 30 characters, and contain at least one uppercase letter, one lowercase letter, one digit, and one special character.');
            return false;
        }

        return true;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (!validate()) return;

        setLoading(true);

        try {
            await authApi.register(credentials);
            setSuccess('Registration successful! Redirecting to login...');
            setTimeout(() => navigate('/login'), 2000);
        } catch (err) {
            const serverError = err.response?.data;
            if (typeof serverError === 'string') {
                setError(serverError);
            } else if (serverError && typeof serverError === 'object') {
                if (serverError.errors && Array.isArray(serverError.errors)) {
                    setError(serverError.errors.map(e => e.defaultMessage).join(', '));
                } else {
                    setError(serverError.message || 'Registration failed.');
                }
            } else {
                setError('Registration failed. Username might be taken.');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 'calc(100vh - 80px)' }}>
            <div className="card glass-panel" style={{ width: '100%', maxWidth: '400px' }}>
                <h2 className="text-center mb-6">Create Account</h2>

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

                    <div className="form-group mb-6">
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

                    <button
                        type="submit"
                        className="btn btn-primary btn-full"
                        disabled={loading || success}
                    >
                        {loading ? 'Creating...' : 'Register'}
                    </button>
                </form>

                <p className="text-center mt-6" style={{ fontSize: '0.875rem' }}>
                    Already have an account? <Link to="/login" style={{ color: 'var(--primary-color)' }}>Login here</Link>
                </p>
            </div>
        </div>
    );
};

export default RegisterPage;
