import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContextDef';
import { userApi } from '../api/userApi';

const ProfilePage = () => {
    const { user, setHasProfile } = useContext(AuthContext);
    const [profile, setProfile] = useState({ username: user.username, fullName: '', email: '', phone: '' });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [isNew, setIsNew] = useState(false);
    const [editing, setEditing] = useState(false);
    const [msg, setMsg] = useState({ text: '', type: '' });

    useEffect(() => {
        let isMounted = true;
        const fetchProfile = async () => {
            try {
                const data = await userApi.getProfile(user.username);
                if (isMounted) {
                    setProfile({ ...data, username: user.username });
                    setIsNew(false);
                }
            } catch (err) {
                if (isMounted) {
                    if (err.response?.status === 404) {
                        setIsNew(true);
                        setMsg({ text: 'No profile found. Please create one.', type: 'error' });
                    }
                }
            } finally {
                if (isMounted) setLoading(false);
            }
        };

        fetchProfile();
        return () => { isMounted = false; };
    }, [user.username]);

    const handleChange = (e) => setProfile({ ...profile, [e.target.name]: e.target.value });

    const validate = () => {
        if (!profile.fullName || profile.fullName.trim().length < 2 || profile.fullName.trim().length > 50) {
            setMsg({ text: 'Full Name must be between 2 and 50 characters.', type: 'error' });
            return false;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(profile.email)) {
            setMsg({ text: 'Please provide a valid email address.', type: 'error' });
            return false;
        }

        const phoneRegex = /^\+?[0-9]{10,15}$/;
        if (!phoneRegex.test(profile.phone)) {
            setMsg({ text: 'Phone number must be a valid format with 10 to 15 digits.', type: 'error' });
            return false;
        }

        return true;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMsg({ text: '', type: '' });

        if (!validate()) return;

        setSaving(true);
        try {
            if (isNew) {
                await userApi.createProfile(profile);
                setIsNew(false);
                setEditing(false);
                setHasProfile(true);
                setMsg({ text: 'Profile created successfully!', type: 'success' });
            } else {
                await userApi.updateProfile(user.username, profile);
                setEditing(false);
                setMsg({ text: 'Profile updated successfully!', type: 'success' });
            }
        } catch (err) {
            const serverError = err.response?.data;
            let errorMsg = 'Failed to save profile';
            if (typeof serverError === 'string') {
                errorMsg = serverError;
            } else if (serverError && typeof serverError === 'object') {
                if (serverError.errors && Array.isArray(serverError.errors)) {
                    errorMsg = serverError.errors.map(e => e.defaultMessage).join(', ');
                } else {
                    errorMsg = serverError.message || errorMsg;
                }
            }
            setMsg({ text: errorMsg, type: 'error' });
        } finally {
            setSaving(false);
        }
    };

    const handleCancel = () => {
        setEditing(false);
        setMsg({ text: '', type: '' });
    };

    if (loading) return <div className="animate-fade-in" style={{ padding: '2rem' }}>Loading...</div>;

    const isEditable = isNew || editing;

    return (
        <div className="animate-fade-in" style={{ display: 'flex', justifyContent: 'center' }}>
            <div className="card glass-panel" style={{ width: '100%', maxWidth: '600px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                    <h2 style={{ marginBottom: 0 }}>{isNew ? 'Create Profile' : 'My Profile'}</h2>
                    {!isNew && !editing && (
                        <button
                            className="btn btn-primary"
                            onClick={() => setEditing(true)}
                        >
                            Edit Profile
                        </button>
                    )}
                </div>

                {msg.text && <div className={`alert alert-${msg.type}`}>{msg.text}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label">Username</label>
                        <input
                            type="text"
                            className="form-input"
                            value={profile.username}
                            disabled
                            style={{ opacity: 0.7 }}
                        />
                    </div>

                    <div className="form-group mb-4">
                        <label className="form-label">Full Name</label>
                        <input
                            type="text"
                            name="fullName"
                            className="form-input"
                            value={profile.fullName || ''}
                            onChange={handleChange}
                            disabled={!isEditable}
                            required
                        />
                    </div>

                    <div className="form-group mb-4">
                        <label className="form-label">Email</label>
                        <input
                            type="email"
                            name="email"
                            className="form-input"
                            value={profile.email || ''}
                            onChange={handleChange}
                            disabled={!isEditable}
                            required
                        />
                    </div>

                    <div className="form-group mb-8">
                        <label className="form-label">Phone</label>
                        <input
                            type="tel"
                            name="phone"
                            className="form-input"
                            value={profile.phone || ''}
                            onChange={handleChange}
                            disabled={!isEditable}
                            required
                        />
                    </div>

                    {isEditable && (
                        <div style={{ display: 'flex', gap: '1rem' }}>
                            <button
                                type="submit"
                                className="btn btn-primary"
                                style={{ flex: 1 }}
                                disabled={saving}
                            >
                                {saving ? 'Saving...' : isNew ? 'Create Profile' : 'Save Changes'}
                            </button>
                            {editing && (
                                <button
                                    type="button"
                                    className="btn btn-danger"
                                    onClick={handleCancel}
                                >
                                    Cancel
                                </button>
                            )}
                        </div>
                    )}
                </form>
            </div>
        </div>
    );
};

export default ProfilePage;
