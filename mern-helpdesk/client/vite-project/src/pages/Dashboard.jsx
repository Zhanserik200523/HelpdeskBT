import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth.jsx';

export default function Dashboard() {
    const { user } = useAuth();
    const nav = useNavigate();

    const goNew = () => {
        if (user) nav('/tickets/new');
        else nav('/login', { state: { from: { pathname: '/tickets/new' } } });
    };

    const goMy = () => {
        if (user) nav('/tickets/me');
        else nav('/login', { state: { from: { pathname: '/tickets/me' } } });
    };

    const isStaff = !!user && (user.role === 'agent' || user.role === 'admin');

    return (
        <div className="container">
            {/* HERO */}
            <div className="card" style={{
                background: 'linear-gradient(135deg,#eef2ff, #f8fafc)',
                borderColor: '#e5e7eb'
            }}>
                <div style={{display:'flex', gap:16, alignItems:'center', flexWrap:'wrap'}}>
                    {/* Если положишь логотип в /public/astrobt-logo.png — отобразится */}
                    <img
                        src="/astrobt-logo.png"
                        alt="Astro BT"
                        onError={(e)=>{ e.currentTarget.style.display='none'; }}
                        style={{width:56, height:56, objectFit:'contain'}}
                    />
                    <div>
                        <div style={{fontSize:22, fontWeight:700}}>Astro BT • HelpDesk</div>
                        <div style={{color:'#475569'}}>Служба поддержки клиентов и партнёров</div>
                    </div>
                    <div style={{marginLeft:'auto', display:'flex', gap:8}}>
                        {!user ? (
                            <>
                                <Link className="btn" to="/login">Войти</Link>
                                <Link className="btn primary" to="/register">Регистрация</Link>
                            </>
                        ) : (
                            <button className="btn primary" onClick={goNew}>Создать заявку</button>
                        )}
                    </div>
                </div>

                {user && (
                    <div style={{marginTop:10, fontSize:13, color:'#64748b'}}>
                        Привет, <b>{user.name}</b>! Быстрые действия ниже 👇
                    </div>
                )}
            </div>

            {/* Быстрые действия */}
            <div style={{
                display:'grid',
                gap:12,
                gridTemplateColumns:'repeat(auto-fill, minmax(240px, 1fr))',
                marginTop:12
            }}>
                <div className="card">
                    <div style={{fontWeight:700, marginBottom:6}}>🧾 Создать заявку</div>
                    <div className="helper" style={{marginBottom:10}}>
                        Опишите проблему и приложите файлы/скриншоты.
                    </div>
                    <button className="btn primary" onClick={goNew}>Новая заявка</button>
                </div>

                <div className="card">
                    <div style={{fontWeight:700, marginBottom:6}}>📂 Мои заявки</div>
                    <div className="helper" style={{marginBottom:10}}>
                        Отслеживайте статусы и отвечайте на комментарии.
                    </div>
                    <button className="btn" onClick={goMy}>Открыть список</button>
                </div>
                <div className="card">
                    <div style={{fontWeight:700, marginBottom:6}}>❓ FAQ</div>
                    <div className="helper" style={{marginBottom:10}}>
                        Короткие инструкции: как создать заявку, следить за статусом и т. д.
                    </div>
                    <Link className="btn" to="/faq">Открыть FAQ</Link>
                </div>
                <div className="card">
                    <div style={{fontWeight:700, marginBottom:6}}>🏢 О компании</div>
                    <div className="helper" style={{marginBottom:10}}>
                        Узнайте больше об Astro BT на официальном сайте.
                    </div>
                    <a className="btn" href="https://astrobt.kz" target="_blank" rel="noreferrer">astrobt.kz ↗</a>
                </div>

                {isStaff && (
                    <div className="card" style={{borderColor:'#dbeafe', background:'#f8fafc'}}>
                        <div style={{fontWeight:700, marginBottom:6}}>🛠️ Панель сотрудника</div>
                        <div className="helper" style={{marginBottom:10}}>
                            Все заявки, назначение, смена статусов и фильтры.
                        </div>
                        <Link className="btn" to="/staff">Перейти</Link>
                    </div>
                )}
            </div>

            {/* Как это работает */}
            <div className="card" style={{marginTop:12}}>
                <div className="h2" style={{marginBottom:8}}>Как это работает</div>
                <ol style={{margin:'0 0 8px 16px', padding:0, lineHeight:1.7}}>
                    <li><b>Создайте заявку</b>: тема, описание, приоритет и вложения.</li>
                    <li><b>Получите номер</b> и следите за статусом в «Мои заявки».</li>
                    <li><b>Диалог</b>: отвечайте на комментарии, прикладывайте уточнения.</li>
                    <li><b>Решение</b>: мы вернём статус <i>resolved/closed</i> после выполнения.</li>
                </ol>
                <div className="helper">Обычно отвечаем в течение рабочего дня.</div>
            </div>

            {/* Контакты */}
            <div className="card" style={{marginTop:12, display:'grid', gap:6}}>
                <div className="h2" style={{marginBottom:0}}>Контакты поддержки</div>
                <div>📧 Email: <a href="mailto:support@astrobt.kz">support@astrobt.kz</a></div>
                <div>📞 Телефон: <a href="tel:+77272230365">+7 727 223-03-65</a></div>
                <div className="helper">Пн–Пт 09:00–18:00 (Алматы)</div>
            </div>
        </div>
    );
}
