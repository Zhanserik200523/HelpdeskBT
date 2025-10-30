import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api'; // ← без .jsx

const STATUSES = ['open','in_progress','resolved','closed'];
const PRIORITIES = ['low','medium','high'];

function Badge({ children, type }) {
    const styles = {
        base: { display:'inline-block', padding:'2px 8px', borderRadius:12, fontSize:12, border:'1px solid #ddd' },
        status: {
            open: { background:'#f6f8ff', borderColor:'#c7d2fe' },
            in_progress: { background:'#fff7ed', borderColor:'#fdba74' },
            resolved: { background:'#ecfdf5', borderColor:'#86efac' },
            closed: { background:'#f5f5f5', borderColor:'#e5e7eb' }
        },
        priority: {
            low: { background:'#f0f9ff', borderColor:'#bae6fd' },
            medium: { background:'#fffbeb', borderColor:'#fde68a' },
            high: { background:'#fef2f2', borderColor:'#fecaca' }
        }
    };
    const style = {
        ...styles.base,
        ...(type === 'status' ? styles.status[children] : styles.priority[children])
    };
    return <span style={style}>{children}</span>;
}

export default function MyTickets() {
    const [data, setData] = useState({ items: [], total: 0, page: 1, limit: 10 });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // фильтры/поиск/сортировка
    const [filters, setFilters] = useState({ status: '', priority: '', q: '', sort: 'new' }); // sort: new|old|priority

    const totalPages = useMemo(
        () => Math.max(1, Math.ceil((data.total || 0) / (data.limit || 10))),
        [data.total, data.limit]
    );

    async function load(page = 1) {
        setLoading(true);
        setError('');
        try {
            const params = new URLSearchParams({ page, limit: data.limit || 10 });
            if (filters.status) params.set('status', filters.status);
            if (filters.priority) params.set('priority', filters.priority);
            if (filters.q) params.set('q', filters.q);

            const res = await api.get(`/tickets/me?${params.toString()}`);
            let payload = res.data;

            // клиентская сортировка (по желанию; сервер уже сортирует по дате убыв.)
            if (filters.sort === 'old') {
                payload.items = [...payload.items].sort((a,b) => new Date(a.createdAt) - new Date(b.createdAt));
            } else if (filters.sort === 'priority') {
                const rank = { high: 0, medium: 1, low: 2 };
                payload.items = [...payload.items].sort((a,b) => (rank[a.priority]??9) - (rank[b.priority]??9));
            }
            setData(payload);
        } catch (e) {
            setError(e?.response?.data?.message || 'Не удалось загрузить ваши заявки');
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => { load(1); /* eslint-disable-line react-hooks/exhaustive-deps */ }, []);

    function go(page) {
        const p = Math.min(Math.max(1, page), totalPages);
        if (p !== data.page) load(p);
    }

    return (
        <div className="container">
            <div className="card" style={{display:'grid', gap:12}}>
                <div style={{display:'flex', alignItems:'center', gap:12}}>
                    <h2 className="h2" style={{margin:'0'}}>Мои заявки</h2>
                    <Link to="/tickets/new" className="btn" style={{marginLeft:'auto'}}>+ Новая заявка</Link>
                </div>

                {/* Фильтры */}
                <div style={{display:'flex', gap:8, flexWrap:'wrap'}}>
                    <select
                        className="input"
                        value={filters.status}
                        onChange={e=>setFilters(f=>({ ...f, status: e.target.value }))}
                        style={{maxWidth:180}}
                    >
                        <option value="">Статус: все</option>
                        {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>

                    <select
                        className="input"
                        value={filters.priority}
                        onChange={e=>setFilters(f=>({ ...f, priority: e.target.value }))}
                        style={{maxWidth:180}}
                    >
                        <option value="">Приоритет: все</option>
                        {PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
                    </select>

                    <input
                        className="input"
                        placeholder="Поиск по теме"
                        value={filters.q}
                        onChange={e=>setFilters(f=>({ ...f, q: e.target.value }))}
                        style={{minWidth:220}}
                    />

                    <select
                        className="input"
                        value={filters.sort}
                        onChange={e=>setFilters(f=>({ ...f, sort: e.target.value }))}
                        title="Сортировка (клиентская)"
                        style={{maxWidth:200}}
                    >
                        <option value="new">Сначала новые</option>
                        <option value="old">Сначала старые</option>
                        <option value="priority">По приоритету</option>
                    </select>

                    <button className="btn" onClick={()=>load(1)}>Применить</button>
                    <button className="btn" onClick={()=>{ setFilters({ status:'', priority:'', q:'', sort:'new' }); load(1); }}>Сбросить</button>
                </div>

                {error && <div className="error" role="alert">{error}</div>}

                {/* Список */}
                {loading ? (
                    <div>Загрузка…</div>
                ) : data.items.length === 0 ? (
                    <div className="helper">Пока нет заявок. <Link to="/tickets/new">Создайте первую</Link>.</div>
                ) : (
                    <ul style={{listStyle:'none', padding:0, margin:0, display:'grid', gap:8}}>
                        {data.items.map(t => (
                            <li key={t._id} style={{border:'1px solid var(--border)', borderRadius:10, padding:12}}>
                                <div style={{display:'flex', gap:8, alignItems:'baseline'}}>
                                    <Link to={`/tickets/${t._id}`} style={{fontWeight:600, fontSize:16}}>{t.title}</Link>
                                    <Badge type="status">{t.status}</Badge>
                                    <Badge type="priority">{t.priority}</Badge>
                                    <span style={{marginLeft:'auto', fontSize:12, color:'#6b7280'}}>
                    {new Date(t.createdAt).toLocaleString()}
                  </span>
                                </div>
                                {t.description && (
                                    <div style={{marginTop:6, color:'#374151'}}>
                                        {t.description.slice(0, 140)}{t.description.length > 140 ? '…' : ''}
                                    </div>
                                )}
                            </li>
                        ))}
                    </ul>
                )}

                {/* Пагинация */}
                {!loading && data.total > data.limit && (
                    <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginTop:8}}>
                        <div className="helper">
                            Всего: {data.total} • Страница {data.page} из {totalPages}
                        </div>
                        <div style={{display:'flex', gap:8}}>
                            <button className="btn" onClick={()=>go(1)} disabled={data.page<=1}>« Первая</button>
                            <button className="btn" onClick={()=>go(data.page-1)} disabled={data.page<=1}>‹ Назад</button>
                            <button className="btn" onClick={()=>go(data.page+1)} disabled={data.page>=totalPages}>Вперёд ›</button>
                            <button className="btn" onClick={()=>go(totalPages)} disabled={data.page>=totalPages}>Последняя »</button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
