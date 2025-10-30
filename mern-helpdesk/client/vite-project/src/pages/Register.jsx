import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../auth.jsx';

function isEmail(v){ return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); }

export default function Register() {
    const { register } = useAuth();
    const nav = useNavigate();

    const [name, setName] = useState('');
    const [email,setEmail] = useState('');
    const [password,setPassword] = useState('');
    const [confirm,setConfirm] = useState('');
    const [showPw, setShowPw] = useState(false);
    const [showPw2, setShowPw2] = useState(false);

    const [err,setErr] = useState('');
    const [loading,setLoading] = useState(false);
    const [touched, setTouched] = useState({name:false, email:false, password:false, confirm:false});

    const nameValid = name.trim().length >= 2;
    const emailValid = isEmail(email);
    const pwValid = password.length >= 8;
    const confirmValid = confirm === password && confirm.length > 0;

    const formValid = nameValid && emailValid && pwValid && confirmValid;

    async function onSubmit(e){
        e.preventDefault();
        setErr('');
        if (!formValid) return;
        setLoading(true);
        try {
            await register(name.trim(), email, password);
            nav('/', { replace:true });
        } catch (e) {
            setErr(e?.response?.data?.message || 'Не удалось создать аккаунт. Попробуйте ещё раз.');
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="container">
            <div className="card">
                <h2 className="h2">Регистрация</h2>

                {err && <div className="error" role="alert">{err}</div>}

                <form onSubmit={onSubmit} noValidate>
                    <div className="field">
                        <label htmlFor="name">Имя</label>
                        <input
                            id="name" className={`input ${touched.name && !nameValid ? 'err':''}`}
                            placeholder="Как к вам обращаться"
                            value={name}
                            onChange={e=>setName(e.target.value)}
                            onBlur={()=>setTouched(s=>({...s,name:true}))}
                            aria-invalid={touched.name && !nameValid}
                        />
                        {touched.name && !nameValid && <div className="helper">Минимум 2 символа</div>}
                    </div>

                    <div className="field">
                        <label htmlFor="email">Email</label>
                        <input
                            id="email" className={`input ${touched.email && !emailValid ? 'err':''}`}
                            type="email" placeholder="you@example.com" autoComplete="email"
                            value={email}
                            onChange={e=>setEmail(e.target.value)}
                            onBlur={()=>setTouched(s=>({...s,email:true}))}
                            aria-invalid={touched.email && !emailValid}
                        />
                        {touched.email && !emailValid && <div className="helper">Введите корректный email</div>}
                    </div>

                    <div className="field">
                        <label htmlFor="password">Пароль</label>
                        <div className="row">
                            <input
                                id="password" className={`input ${touched.password && !pwValid ? 'err':''}`}
                                type={showPw ? 'text' : 'password'}
                                placeholder="Минимум 8 символов"
                                autoComplete="new-password"
                                value={password}
                                onChange={e=>setPassword(e.target.value)}
                                onBlur={()=>setTouched(s=>({...s,password:true}))}
                                aria-invalid={touched.password && !pwValid}
                                style={{flex:1}}
                            />
                            <button type="button" className="eye" onClick={()=>setShowPw(v=>!v)} aria-label={showPw?'Скрыть пароль':'Показать пароль'}>
                                {showPw ? '🙈' : '👁️'}
                            </button>
                        </div>
                        {touched.password && !pwValid && <div className="helper">Минимальная длина пароля — 8 символов</div>}
                    </div>

                    <div className="field">
                        <label htmlFor="confirm">Подтвердите пароль</label>
                        <div className="row">
                            <input
                                id="confirm" className={`input ${touched.confirm && !confirmValid ? 'err':''}`}
                                type={showPw2 ? 'text' : 'password'}
                                placeholder="Ещё раз пароль"
                                autoComplete="new-password"
                                value={confirm}
                                onChange={e=>setConfirm(e.target.value)}
                                onBlur={()=>setTouched(s=>({...s,confirm:true}))}
                                aria-invalid={touched.confirm && !confirmValid}
                                style={{flex:1}}
                            />
                            <button type="button" className="eye" onClick={()=>setShowPw2(v=>!v)} aria-label={showPw2?'Скрыть пароль':'Показать пароль'}>
                                {showPw2 ? '🙈' : '👁️'}
                            </button>
                        </div>
                        {touched.confirm && !confirmValid && <div className="helper">Пароли должны совпадать</div>}
                    </div>

                    <div className="footer">
                        <Link to="/login">Уже есть аккаунт? Войти</Link>
                        <button className="btn primary" disabled={!formValid || loading}>
                            {loading ? <><span className="spin"></span> Создаём…</> : 'Создать аккаунт'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
