import { useEffect, useMemo, useState } from 'react';
import { api } from '../api';
import { useAuth } from '../auth.jsx';
import { Link } from 'react-router-dom';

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

function Card({ t, onStatus, onAssignMe }) {
    const attachments = t.attachments?.length || 0;
    const updated = new Date(t.updatedAt || t.createdAt).toLocaleString();
    const descr = (t.description || '').slice(0, 140);

    return (
        <div style={{
            border:'1px solid #e5e7eb',
            borderRadius:12,
            padding:12,
            display:'grid',
            gap:8,
            boxShadow:'0 1px 2px rgba(0,0,0,0.03)'
        }}>
            <div style={{display:'flex', alignItems:'baseline', gap:8}}>
                <Link to={`/tickets/${t._id}`} style={{fontSize:18, fontWeight:600, textDecoration:'none'}}>
                    {t.title}
                </Link>
                <Badge type="status">{t.status}</Badge>
                <Badge type="priority">{t.priority}</Badge>
                <span style={{marginLeft:'auto', fontSize:12, color:'#6b7280'}}>🕒 {updated}</span>
            </div>

            {descr && <div style={{color:'#374151'}}>{descr}{t.description?.length > 140 ? '…' : ''}</div>}

            <div style={{display:'flex', gap:16, fontSize:14, color:'#374151'}}>
                <span>👤 <b>Автор:</b> {t.createdBy?.name}</span>
                <span>🧑‍💻 <b>Исполнитель:</b> {t.assignedTo?.name || '—'}</span>
                <span>📎 <b>Вложения:</b> {attachments}</span>
            </div>

            <div style={{display:'flex', gap:8}}>
                <select
                    value={t.status}
                    onChange={(e)=>onStatus(t._id, e.target.value)}
                    style={{padding:'6px 8px', borderRadius:8, border:'1px solid #e5e7eb'}}
                >
                    {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>

                <button
                    onClick={()=>onAssignMe(t._id)}
                    style={{padding:'6px 10px', border:'1px solid #e5e7eb', borderRadius:8, background:'#fff'}}
                >
                    Назначить меня
                </button>

                <Link
                    to={`/tickets/${t._id}`}
                    style={{padding:'6px 10px', border:'1px solid #e5e7eb', borderRadius:8, background:'#f9fafb', textDecoration:'none'}}
                >
                    Открыть
                </Link>
            </div>
        </div>
    );
}

export default function StaffTickets() {
    const { user } = useAuth();
    const [data,setData] = useState({ items:[], total:0, page:1, limit:10 });
    const [loading,setLoading] = useState(true);
    const [filters,setFilters] = useState({ status:'', priority:'', q:'' });
    const [view,setView] = useState('cards'); // 'table' | 'cards'

    async function load(page=1) {
        setLoading(true);
        const params = new URLSearchParams({ page, limit: 20 });
        if (filters.status) params.set('status', filters.status);
        if (filters.priority) params.set('priority', filters.priority);
        if (filters.q) params.set('q', filters.q);
        const res = await api.get(`/tickets?${params.toString()}`);
        setData(res.data);
        setLoading(false);
    }

    useEffect(() => { load(1); /* eslint-disable-next-line */ }, []);

    async function setStatus(id, status) {
        await api.patch(`/tickets/${id}`, { status });
        await load(data.page);
    }

    async function assignMe(id) {
        await api.patch(`/tickets/${id}`, { assignedTo: 'self' });
        await load(data.page);
    }

    // простые счётчики по текущей выборке (на странице)
    const counters = useMemo(() => {
        const c = { open:0, in_progress:0, resolved:0, closed:0 };
        for (const t of data.items) c[t.status] = (c[t.status]||0)+1;
        return c;
    }, [data.items]);

    return (
        <div style={{display:'grid', gap:12}}>
            <div style={{display:'flex', alignItems:'center', gap:12}}>
                <h2 style={{margin:'8px 0'}}>Все заявки</h2>
                <span style={{fontSize:13, color:'#6b7280'}}>
          Open {counters.open} • In progress {counters.in_progress} • Resolved {counters.resolved} • Closed {counters.closed}
        </span>
                <div style={{marginLeft:'auto', display:'flex', gap:6}}>
                    <button
                        onClick={()=>setView('table')}
                        style={{padding:'6px 10px', border:'1px solid #e5e7eb', borderRadius:8, background: view==='table'?'#eef2ff':'#fff'}}
                    >Таблица</button>
                    <button
                        onClick={()=>setView('cards')}
                        style={{padding:'6px 10px', border:'1px solid #e5e7eb', borderRadius:8, background: view==='cards'?'#eef2ff':'#fff'}}
                    >Карточки</button>
                </div>
            </div>

            {/* фильтры */}
            <div style={{display:'flex', gap:8, alignItems:'center'}}>
                <select value={filters.status} onChange={e=>setFilters(f=>({...f,status:e.target.value}))}>
                    <option value="">Статус: все</option>
                    {STATUSES.map(s=> <option key={s} value={s}>{s}</option>)}
                </select>
                <select value={filters.priority} onChange={e=>setFilters(f=>({...f,priority:e.target.value}))}>
                    <option value="">Приоритет: все</option>
                    {PRIORITIES.map(p=> <option key={p} value={p}>{p}</option>)}
                </select>
                <input placeholder="Поиск по теме/описанию" value={filters.q} onChange={e=>setFilters(f=>({...f,q:e.target.value}))} />
                <button onClick={()=>load(1)}>Применить</button>
                <button onClick={() => { setFilters({ status:'', priority:'', q:'' }); load(1); }}>Сбросить</button>
            </div>

            {loading ? <div>Загрузка…</div> : (
                view === 'table' ? (
                    <table border="1" cellPadding="6" style={{borderCollapse:'collapse'}}>
                        <thead>
                        <tr>
                            <th>Тема</th>
                            <th>Автор</th>
                            <th>Исполнитель</th>
                            <th>Статус</th>
                            <th>Приоритет</th>
                            <th>Действия</th>
                        </tr>
                        </thead>
                        <tbody>
                        {data.items.map(t => (
                            <tr key={t._id}>
                                <td><Link to={`/tickets/${t._id}`}>{t.title}</Link></td>
                                <td>{t.createdBy?.name}</td>
                                <td>{t.assignedTo?.name || '—'}</td>
                                <td>
                                    <select value={t.status} onChange={e=>setStatus(t._id, e.target.value)}>
                                        {STATUSES.map(s=> <option key={s} value={s}>{s}</option>)}
                                    </select>
                                </td>
                                <td>{t.priority}</td>
                                <td><button onClick={()=>assignMe(t._id)}>Назначить меня</button></td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                ) : (
                    <div style={{display:'grid', gap:12, gridTemplateColumns:'repeat(auto-fill, minmax(320px, 1fr))'}}>
                        {data.items.map(t => (
                            <Card key={t._id} t={t} onStatus={setStatus} onAssignMe={assignMe} />
                        ))}
                    </div>
                )
            )}
        </div>
    );
}
