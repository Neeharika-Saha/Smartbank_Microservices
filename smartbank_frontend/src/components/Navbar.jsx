import { Link, useNavigate } from 'react-router-dom';
import { useContext, useState, useEffect } from 'react';
import { AuthContext } from '../context/AuthContextDef';
import { userApi } from '../api/userApi';

const Navbar = () => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();

    const [notifications, setNotifications] = useState([]);
    const [showDropdown, setShowDropdown] = useState(false);
    const [lastOpenedCount, setLastOpenedCount] = useState(0);

    const fetchNotifications = async () => {
        try {
            const data = await userApi.getNotifications();
            setNotifications(data);
        } catch (err) {
            console.error('Failed to fetch notifications', err);
        }
    };

    useEffect(() => {
        if (user) {
            fetchNotifications();
            const interval = setInterval(fetchNotifications, 6000);
            return () => clearInterval(interval);
        } else {
            setNotifications([]);
            setLastOpenedCount(0);
        }
    }, [user]);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const toggleDropdown = () => {
        setShowDropdown(!showDropdown);
        if (!showDropdown) {
            setLastOpenedCount(notifications.length);
        }
    };

    const unreadCount = notifications.length - lastOpenedCount;

    return (
        <nav className="glass-panel" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem 2rem', borderBottomRightRadius: '0', borderBottomLeftRadius: '0', position: 'relative', zIndex: 100 }}>
            <div className="logo" style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--primary-color)' }}>
                <Link to="/" style={{ textDecoration: 'none', color: 'inherit' }}>SmartBank</Link>
            </div>

            <div className="nav-links" style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                {user ? (
                    <>
                        <span style={{ color: 'var(--text-secondary)' }}>Welcome, {user.username}</span>

                        {/* Notification Bell Widget */}
                        <div style={{ position: 'relative' }}>
                            <button
                                onClick={toggleDropdown}
                                style={{
                                    background: 'none',
                                    border: 'none',
                                    color: 'var(--text-primary)',
                                    cursor: 'pointer',
                                    padding: '0.5rem',
                                    display: 'flex',
                                    alignItems: 'center',
                                    position: 'relative',
                                    borderRadius: '50%',
                                    backgroundColor: showDropdown ? 'rgba(255,255,255,0.05)' : 'transparent',
                                    transition: 'background-color 0.2s'
                                }}
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" style={{ width: '22px', height: '22px' }}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a9.04 9.04 0 0 1-5.714 0m5.714 0a3 3 0 1 1-5.714 0M3.124 7.5A8.969 8.969 0 0 1 5.292 3m13.416 0a8.969 8.969 0 0 1 2.168 4.5M3.75 8.917V11.8c0 1.253-.538 2.447-1.445 3.287c-.83.768-.33 2.183.8 2.183h17.79c1.13 0 1.63-1.415.8-2.183a5.002 5.002 0 0 1-1.445-3.287V8.917c0-2.3-1.64-4.22-3.83-4.697a3.486 3.486 0 0 0-3.03-1.97c-1.22 0-2.28.63-2.89 1.58M16.5 8.917A4.5 4.5 0 0 0 12 4.417" />
                                </svg>
                                {unreadCount > 0 && (
                                    <span style={{
                                        position: 'absolute',
                                        top: '4px',
                                        right: '4px',
                                        width: '10px',
                                        height: '10px',
                                        backgroundColor: 'var(--danger-color)',
                                        borderRadius: '50%',
                                        boxShadow: '0 0 0 2px var(--bg-color)'
                                    }} />
                                )}
                            </button>

                            {/* Notifications Dropdown Panel */}
                            {showDropdown && (
                                <div className="glass-panel" style={{
                                    position: 'absolute',
                                    top: '3rem',
                                    right: '0',
                                    width: '340px',
                                    maxHeight: '420px',
                                    overflowY: 'auto',
                                    zIndex: 1000,
                                    padding: '1.25rem',
                                    boxShadow: '0 20px 25px -5px rgba(0,0,0,0.5)',
                                    backgroundColor: 'var(--surface-color)',
                                    border: '1px solid var(--border-color)'
                                }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
                                        <h3 style={{ fontSize: '1rem', margin: 0, fontWeight: '600' }}>Mock Inbox</h3>
                                        <button 
                                            onClick={fetchNotifications}
                                            style={{
                                                background: 'none',
                                                border: 'none',
                                                color: 'var(--primary-color)',
                                                cursor: 'pointer',
                                                fontSize: '0.8rem',
                                                textDecoration: 'underline'
                                            }}
                                        >
                                            Refresh
                                        </button>
                                    </div>

                                    {notifications.length === 0 ? (
                                        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', textAlign: 'center', fontStyle: 'italic', margin: '2rem 0' }}>
                                            No messages in your mock inbox.
                                        </p>
                                    ) : (
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                            {notifications.map((n) => {
                                                const isCredit = n.subject.toLowerCase().includes('credited');
                                                const isDebit = n.subject.toLowerCase().includes('debited');
                                                const isWelcome = n.subject.toLowerCase().includes('registration');
                                                
                                                let badgeColor = 'rgba(255,255,255,0.05)';
                                                let badgeTextColor = 'var(--text-secondary)';
                                                if (isCredit) {
                                                    badgeColor = 'rgba(16, 185, 129, 0.1)';
                                                    badgeTextColor = '#10b981';
                                                } else if (isDebit) {
                                                    badgeColor = 'rgba(244, 63, 94, 0.1)';
                                                    badgeTextColor = '#f43f5e';
                                                } else if (isWelcome) {
                                                    badgeColor = 'rgba(56, 189, 248, 0.1)';
                                                    badgeTextColor = '#38bdf8';
                                                }

                                                return (
                                                    <div key={n.id} style={{ 
                                                        padding: '0.75rem', 
                                                        borderRadius: '0.5rem', 
                                                        backgroundColor: 'rgba(255,255,255,0.02)',
                                                        border: '1px solid rgba(255,255,255,0.05)'
                                                    }}>
                                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.25rem' }}>
                                                            <span style={{ 
                                                                fontSize: '0.7rem', 
                                                                fontWeight: 'bold', 
                                                                padding: '0.15rem 0.4rem', 
                                                                borderRadius: '4px',
                                                                backgroundColor: badgeColor,
                                                                color: badgeTextColor
                                                            }}>
                                                                {n.subject}
                                                            </span>
                                                            <span style={{ fontSize: '0.65rem', color: 'var(--text-secondary)' }}>
                                                                {new Date(n.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                            </span>
                                                        </div>
                                                        <p style={{ fontSize: '0.8rem', color: 'var(--text-primary)', margin: 0, lineHeight: '1.3', textAlign: 'left' }}>
                                                            {n.body}
                                                        </p>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>

                        <button onClick={handleLogout} className="btn btn-danger" style={{ padding: '0.5rem 1rem' }}>Logout</button>
                    </>
                ) : (
                    <>
                        <Link to="/login" className="btn btn-primary" style={{ textDecoration: 'none' }}>Login</Link>
                        <Link to="/register" className="btn btn-primary" style={{ textDecoration: 'none', backgroundColor: 'transparent', border: '1px solid var(--primary-color)', color: 'var(--primary-color)' }}>Register</Link>
                    </>
                )}
            </div>
        </nav>
    );
};

export default Navbar;
