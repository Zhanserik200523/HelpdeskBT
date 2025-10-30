// src/pages/FaqAdminMock.jsx
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

const LS_KEY = 'faq_items';

function loadFaq() {
    try { return JSON.parse(localStorage.getItem(LS_KEY) || '[]'); }
    catch { return []; }
}
function saveFaq(items) {
    localStorage.setItem(LS_KEY, JSON.stringify(items));
}

export default function FaqAdminMock() {
    const [items, setItems] = useState(() => loadFaq());
    const [q, setQ] = useState('Как удалить свою заявку?');
    const [a, setA] = useState(
        'Откройте «Мои заявки» → карточка → «Удалить» → подтвердите. ' +
        'Запись удалится и в боте, и в Google Sheets.'
    );
    const [filter, setFilter] = useState('');
    const [err, setErr] = useState('');

    useEffect(() => { saveFaq(items); }, [items]);

    const filtered = useMemo(() => {
        const f = filter.trim().toLowerCase();
        if (!f) return items;
        return items.filter(it => it.q.toLowerCase().includes(f) || it.a.toLowerCase().includes(f));
    }, [items, filter]);

    const addItem = (e) => {
        e.preventDefault();
        setErr('');
        const qq = q.trim(), aa = a.trim();
        if (qq.length < 8) return setErr('Вопрос слишком короткий (≥8 симв.).');
        if (aa.length < 12) return setErr('Ответ слишком короткий (≥12 симв.).');

        setItems(prev => [
            { id: `faq_${Date.now()}`, q: qq, a: aa, createdAt: new Date().toISOString() },
            ...prev
        ]);
    };

    const delItem = (id) => setItems(prev => prev.filter(it => it.id !== id));
    const clearAll = () => {
        if (confirm('Удалить все записи FAQ?')) setItems([]);
    };

    return (
        <div className="container" style={{ maxWidth: 980, margin: '0 auto' }}>
            {/* Заголовок */}
            <div className="card" style={{ marginBottom: 12, display:'flex', gap:12, alignItems:'center' }}>
                <img src="/astrobt-logo.png" alt="Astro BT"
                     onError={(e)=>{ e.currentTarget.style.display='none'; }}
                     style={{ width:40, height:40, objectFit:'contain' }}/>
                <div>
                    <div style={{ fontSize:22, fontWeight:700 }}>FAQ • Админ-панель </div>
                    <div className="helper">Добавление/удаление вопросов</div>
                </div>
                <div style={{ marginLeft:'auto', display:'flex', gap:8 }}>
                    <Link className="btn" to="/faq">Публичный FAQ</Link>
                    <Link className="btn" to="/">На главную</Link>
                </div>
            </div>

            {/* Форма */}
            <form className="card" onSubmit={addItem} style={{ display:'grid', gap:10 }}>
                <div className="h2" style={{ marginBottom:4 }}>Добавить запись</div>

                <label style={{ fontWeight:600 }}>Вопрос</label>
                <input type="text" value={q} onChange={e=>setQ(e.target.value)}
                       placeholder="Введите вопрос…" />

                <label style={{ fontWeight:600 }}>Ответ</label>
                <textarea rows={5} value={a} onChange={e=>setA(e.target.value)}
                          placeholder="Короткий и понятный ответ…" />

                {err && <div style={{ color:'#b91c1c', fontSize:13 }}>{err}</div>}

                <div style={{ display:'flex', gap:8 }}>
                    <button className="btn primary" type="submit">Сохранить</button>
                    <button className="btn" type="button" onClick={()=>{ setQ(''); setA(''); }}>Очистить поля</button>
                </div>
            </form>

            {/* Поиск и массовые действия */}
            <div className="card" style={{ marginTop:12, display:'flex', gap:8, alignItems:'center', flexWrap:'wrap' }}>
                <div className="h2" style={{ marginBottom:0 }}>Список ({items.length})</div>
                <input type="search" value={filter} onChange={e=>setFilter(e.target.value)}
                       placeholder="Поиск по вопросу/ответу…" style={{ marginLeft:'auto' }}/>
                <button className="btn" onClick={clearAll}>Очистить всё</button>
            </div>

            {/* Таблица/карточки */}
            <div className="card" style={{ marginTop:8, display:'grid', gap:8 }}>
                {filtered.length === 0 ? (
                    <div className="helper">Пока нет записей или ничего не найдено.</div>
                ) : filtered.map(it => (
                    <div key={it.id} style={{ border:'1px solid #e5e7eb', borderRadius:8, padding:10 }}>
                        <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                            <div style={{ fontWeight:700, flex:1 }}>{it.q}</div>
                            <button className="btn" onClick={()=>delItem(it.id)}>Удалить</button>
                        </div>
                        <div style={{ color:'#475569', marginTop:6, whiteSpace:'pre-line' }}>{it.a}</div>
                        <div className="helper" style={{ marginTop:6 }}>
                            Создано: {new Date(it.createdAt).toLocaleString()}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
