import { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../auth.jsx';

function isEmail(v){ return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); }

export default function Login() {
    const { login } = useAuth();
    const nav = useNavigate();
    const loc = useLocation();
    const redirectTo = loc.state?.from?.pathname || '/';

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPw, setShowPw] = useState(false);
    const [err, setErr] = useState('');
    const [loading, setLoading] = useState(false);
    const [touched, setTouched] = useState({email:false, password:false});

    const emailValid = isEmail(email);
    const pwValid = password.length >= 8;
    const formValid = emailValid && pwValid;

    async function onSubmit(e){
        e.preventDefault();
        setErr('');
        if (!formValid) return;
        setLoading(true);
        try {
            await login(email, password);
            nav(redirectTo, { replace:true });
        } catch (e) {
            setErr(e?.response?.data?.message || 'Не удалось войти. Проверьте данные и попробуйте ещё раз.');
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="container">
            <div className="card">
                <h2 className="h2">Вход</h2>

                {err && <div className="error" role="alert">{err}</div>}

                <form onSubmit={onSubmit} noValidate>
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
                                autoComplete="current-password"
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

                    <div className="footer">
                        <Link to="/register">Нет аккаунта? Регистрация</Link>
                        <button className="btn primary" disabled={!formValid || loading}>
                            {loading ? <><span className="spin"></span> Входим…</> : 'Войти'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
