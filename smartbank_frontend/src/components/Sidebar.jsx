import { NavLink } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContextDef';

const Sidebar = () => {
    const { user, hasProfile } = useContext(AuthContext);

    if (!user) return null;

    const getLinkStyle = (isActive, isDisabled) => ({
        display: 'block',
        padding: '0.75rem 1rem',
        borderRadius: '0.5rem',
        textDecoration: 'none',
        color: isDisabled ? 'var(--text-muted, #888)' : (isActive ? '#fff' : 'var(--text-secondary)'),
        backgroundColor: isDisabled ? 'transparent' : (isActive ? 'var(--primary-hover)' : 'transparent'),
        cursor: isDisabled ? 'not-allowed' : 'pointer',
        opacity: isDisabled ? 0.5 : 1,
        pointerEvents: isDisabled ? 'none' : 'auto',
        transition: 'all 0.2s'
    });

    return (
        <div className="glass-panel" style={{ width: '250px', height: '100%', borderRadius: '0', borderRight: '1px solid var(--glass-border)', padding: '2rem 1rem' }}>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <li>
                    <NavLink
                        to="/dashboard"
                        style={({ isActive }) => getLinkStyle(isActive, !hasProfile)}
                    >
                        Dashboard
                    </NavLink>
                </li>
                <li>
                    <NavLink
                        to="/deposit-withdraw"
                        style={({ isActive }) => getLinkStyle(isActive, !hasProfile)}
                    >
                        Deposit / Withdraw
                    </NavLink>
                </li>
                <li>
                    <NavLink
                        to="/transfer"
                        style={({ isActive }) => getLinkStyle(isActive, !hasProfile)}
                    >
                        Transfer Funds
                    </NavLink>
                </li>
                <li>
                    <NavLink
                        to="/profile"
                        style={({ isActive }) => getLinkStyle(isActive, false)}
                    >
                        My Profile
                    </NavLink>
                </li>
                {user.role !== 'ADMIN' && (
                    <li>
                        <NavLink
                            to="/help"
                            style={({ isActive }) => getLinkStyle(isActive, false)}
                        >
                            Help & Support
                        </NavLink>
                    </li>
                )}

                {user.role === 'ADMIN' && (
                    <li>
                        <NavLink
                            to="/admin"
                            style={({ isActive }) => ({
                                ...getLinkStyle(isActive, !hasProfile),
                                backgroundColor: !hasProfile ? 'transparent' : (isActive ? 'var(--danger-color)' : 'rgba(244, 63, 94, 0.1)'),
                                color: !hasProfile ? 'var(--text-muted, #888)' : (isActive ? '#fff' : 'var(--danger-color)'),
                                marginTop: '1rem'
                            })}
                        >
                            Admin Panel
                        </NavLink>
                    </li>
                )}
            </ul>
        </div>
    );
};

export default Sidebar;
