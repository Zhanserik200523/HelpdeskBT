import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth.jsx';

function Initials({ name }) {
    const s = (name || '').trim().split(/\s+/);
    const letters = (s[0]?.[0] || '') + (s[1]?.[0] || '');
    return <div className="avatar" title={name}>{letters.toUpperCase() || 'U'}</div>;
}

export default function Header() {
    const { user, logout } = useAuth();
    const nav = useNavigate();
    const [open, setOpen] = useState(false);
    const [mobile, setMobile] = useState(false);

    const isStaff = user && (user.role === 'agent' || user.role === 'admin');
    const isAdmin = user && user.role === 'admin';
    const goNew = () => nav('/tickets/new');
    const goMy = () => nav('/tickets/me');

    return (
        <header className="header">
            <div className="wrap">
                <Link to="/" className="logo">
                    {/* Положи файл в public/astrobt-logo.png чтобы показать логотип */}
                    <img src="/astrobt-logo.png" alt="" onError={(e)=>{e.currentTarget.style.display='none'}} />
                    <span>Astro BT • HelpDesk</span>
                </Link>

                <nav className="nav">
                    <NavLink to="/" end className={({isActive}) => isActive ? 'active' : undefined}>Главная</NavLink>
                    <NavLink to="/tickets/new" className={({isActive}) => isActive ? 'active' : undefined}>Новая заявка</NavLink>
                    <NavLink to="/tickets/me" className={({isActive}) => isActive ? 'active' : undefined}>Мои заявки</NavLink>
                    {isStaff && (
                        <NavLink to="/staff" className={({isActive}) => isActive ? 'active' : undefined}>Панель сотрудника</NavLink>
                    )}
                    {isAdmin && (
                        <NavLink to="/admin/users" className={({isActive}) => isActive ? 'active' : undefined}>Админ-панель</NavLink>
                    )}
                </nav>

                <div className="grow" />

                {/* Действия справа */}
                <div className="actions">
                    <button className="btn primary" onClick={goNew}>Создать заявку</button>

                    {!user ? (
                        <>
                            <Link to="/login" className="btn">Войти</Link>
                            <Link to="/register" className="btn">Регистрация</Link>
                        </>
                    ) : (
                        <div className="dropdown">
                            <button className="btn" onClick={()=>setOpen(v=>!v)} aria-haspopup="menu" aria-expanded={open}>
                                <Initials name={user.name} />
                            </button>
                            {open && (
                                <div className="menu" role="menu">
                                    <div className="helper" style={{padding:'4px 8px'}}>Вошли как <b>{user.name}</b> ({user.role})</div>
                                    <Link to="/tickets/me" onClick={()=>setOpen(false)} role="menuitem">📂 Мои заявки</Link>
                                    {isStaff && <Link to="/staff" onClick={()=>setOpen(false)} role="menuitem">🛠️ Панель сотрудника</Link>}
                                    {isAdmin && <Link to="/admin/users" onClick={()=>setOpen(false)} role="menuitem">🧑‍💼 Админ-панель</Link>}

                                    <button onClick={()=>{ setOpen(false); logout(); }} role="menuitem">↩︎ Выйти</button>
                                </div>
                            )}
                        </div>
                    )}

                    <button className="btn burger" onClick={()=>setMobile(v=>!v)} aria-label="Меню">☰</button>
                </div>
            </div>

            {/* Мобильное меню */}
            {mobile && (
                <div className="mobileMenu">
                    <NavLink to="/" end onClick={()=>setMobile(false)}>Главная</NavLink>
                    <NavLink to="/tickets/new" onClick={()=>setMobile(false)}>Новая заявка</NavLink>
                    <NavLink to="/tickets/me" onClick={()=>setMobile(false)}>Мои заявки</NavLink>
                    {isStaff && <NavLink to="/staff" onClick={()=>setMobile(false)}>Панель сотрудника</NavLink>}
                    {isAdmin && <Link to="/admin/users" onClick={()=>setOpen(false)} role="menuitem">🧑‍💼 Админ-панель</Link>}
                    {!user ? (
                        <>
                            <NavLink to="/login" onClick={()=>setMobile(false)}>Войти</NavLink>
                            <NavLink to="/register" onClick={()=>setMobile(false)}>Регистрация</NavLink>
                        </>
                    ) : (
                        <button className="btn" onClick={()=>{ setMobile(false); logout(); }}>Выйти</button>
                    )}
                </div>
            )}
        </header>
    );
}
