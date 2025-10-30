import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../auth.jsx';

const ROLES = ['user','agent','admin'];

function Row({ u, onRole, onDelete }) {
    return (
        <tr>
            <td>{u.name}</td>
            <td>{u.email}</td>
            <td>
                <select
                    value={u.role}
                    onChange={(e)=>onRole(u._id, e.target.value)}
                    style={{ padding:'6px 8px', borderRadius:8, border:'1px solid #e5e7eb' }}
                >
                    {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
                </select>
            </td>
            <td style={{whiteSpace:'nowrap'}}>
                <button
                    onClick={()=>onDelete(u._id)}
                    className="btn"
                    style={{ background:'#ef4444', color:'#fff', border:'1px solid #ef4444' }}
                >
                    Удалить
                </button>
            </td>
        </tr>
    );
}

export default function AdminUsers() {
    const { user, token } = useAuth();
    const nav = useNavigate();

    // простая защита на фронте (на бэке уже есть auth(['admin']))
    useEffect(() => {
        if (!user) return;
        if (user.role !== 'admin') nav('/');
    }, [user, nav]);

    const [items, setItems] = useState([]);
    const [total, setTotal] = useState(0);
    const [page, setPage] = useState(1);
    const [limit] = useState(20);
    const [q, setQ] = useState('');
    const [loading, setLoading] = useState(true);
    const [err, setErr] = useState('');
    async function load(p = 1) {
        setLoading(true);
        setErr('');
        try {
            const params = new URLSearchParams({ page: p, limit, search: q });
            // ЕСЛИ у тебя api.baseURL === '/api' — оставь как есть:
            const res = await api.get(`/admin/users?${params.toString()}`);
            // ЕСЛИ baseURL пустой — используй:
            // const res = await api.get(`/api/admin/users?${params.toString()}`);

            setItems(res.data.items || []);
            setTotal(res.data.total || 0);
            setPage(res.data.page || 1);
        } catch (e) {
            console.error('LOAD USERS ERROR', e);
            setErr(e?.response?.data?.message || e.message || 'Ошибка загрузки');
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => { load(1); /* eslint-disable-next-line */ }, []);

    async function changeRole(id, role) {
        try {
            await api.patch(`/admin/users/${id}/role`, { role });
            // оптимистично обновим локально
            setItems(prev => prev.map(x => x._id === id ? { ...x, role } : x));
        } catch (e) {
            alert(e?.response?.data?.message || 'Ошибка смены роли');
            await load(page);
        }
    }

    async function removeUser(id) {
        if (!window.confirm('Удалить пользователя?')) return;
        try {
            await api.delete(`/admin/users/${id}`);
            setItems(prev => prev.filter(x => x._id !== id));
            setTotal(t => Math.max(0, t - 1));
        } catch (e) {
            alert(e?.response?.data?.message || 'Ошибка удаления');
        }
    }

    const pages = useMemo(() => Math.max(1, Math.ceil(total / limit)), [total, limit]);

    return (
        <div className="container" style={{ padding: 16 }}>
            <h1 style={{ margin: '8px 0 16px', fontSize: 22, fontWeight: 700 }}>Админ-панель • Пользователи</h1>

            {/* инструменты */}
            <div style={{ display:'flex', gap:8, alignItems:'center', marginBottom:12 }}>
                <input
                    placeholder="Поиск по имени или email"
                    value={q}
                    onChange={(e)=>setQ(e.target.value)}
                    style={{ padding:'8px 10px', border:'1px solid #e5e7eb', borderRadius:8, width:320 }}
                />
                <button className="btn" onClick={()=>load(1)}>Найти</button>
                <button className="btn" onClick={()=>{ setQ(''); load(1); }}>Сбросить</button>
                <div style={{ marginLeft:'auto', color:'#6b7280', fontSize:13 }}>
                    Всего: {total}
                </div>
            </div>

            {/* таблица */}
            {loading ? (
                <div>Загрузка…</div>
            ) : (
                <div style={{ overflowX:'auto' }}>
                    <table className="table" style={{ borderCollapse:'collapse', width:'100%' }}>
                        <thead style={{ background:'#f3f4f6' }}>
                        <tr>
                            <th style={th}>Имя</th>
                            <th style={th}>Email</th>
                            <th style={th}>Роль</th>
                            <th style={th}>Действия</th>
                        </tr>
                        </thead>
                        <tbody>
                        {items.map(u => (
                            <Row key={u._id} u={u} onRole={changeRole} onDelete={removeUser} />
                        ))}
                        {items.length === 0 && (
                            <tr><td colSpan={4} style={{ padding:16, textAlign:'center', color:'#6b7280' }}>Ничего не найдено</td></tr>
                        )}
                        </tbody>
                    </table>
                </div>
            )}

            {/* пагинация */}
            <div style={{ display:'flex', gap:8, alignItems:'center', marginTop:12, justifyContent:'center' }}>
                <button className="btn" disabled={page<=1} onClick={()=>load(page-1)}>Назад</button>
                <span style={{ fontSize:13, color:'#6b7280' }}>
          Стр. {page} из {pages}
        </span>
                <button className="btn" disabled={page>=pages} onClick={()=>load(page+1)}>Вперёд</button>
            </div>
        </div>
    );
}

const th = { textAlign:'left', padding:'10px', borderBottom:'1px solid #e5e7eb' };
