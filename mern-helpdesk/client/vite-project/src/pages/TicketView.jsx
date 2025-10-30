import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../auth.jsx';

const BADGE = {
    open: { bg:'#f6f8ff', br:'#c7d2fe' },
    in_progress: { bg:'#fff7ed', br:'#fdba74' },
    resolved: { bg:'#ecfdf5', br:'#86efac' },
    closed: { bg:'#f5f5f5', br:'#e5e7eb' },
    cancelled: { bg:'#f3f4f6', br:'#e5e7eb' }
};

export default function TicketView() {
    const { id } = useParams();
    const nav = useNavigate();
    const { user } = useAuth();

    const [ticket,setTicket] = useState(null);
    const [comments,setComments] = useState([]);
    const [loadErr, setLoadErr] = useState('');
    const [busy,setBusy] = useState(false);

    const [text,setText] = useState('');
    const [files,setFiles] = useState([]);

    const isAdmin = user?.role === 'admin';
    const isFinal = ['resolved','closed','cancelled'].includes(ticket?.status || '');

    async function load() {
        setLoadErr('');
        try {
            const tRes = await api.get(`/tickets/${id}`);
            setTicket(tRes.data);
            // Комментарии грузим «мягко»: даже если упадут — карточка отрисуется
            api.get(`/comments/${id}`).then(r => setComments(r.data)).catch(() => setComments([]));
        } catch (e) {
            const msg = e?.response?.data?.message || e.message || 'Не удалось загрузить заявку';
            setLoadErr(msg);
        }
    }

    useEffect(()=>{ load(); /* eslint-disable-next-line */ },[id]);

    async function addComment(e){
        e.preventDefault();
        if (!text.trim()) return;
        try {
            await api.post('/comments', { ticketId: id, body: text.trim() });
            setText('');
            await load();
        } catch (e) {
            alert(e?.response?.data?.message || 'Не удалось добавить комментарий');
        }
    }

    async function uploadFiles(e){
        e.preventDefault();
        if (!files?.length) return;
        try {
            const fd = new FormData();
            [...files].forEach(f => fd.append('files', f));
            await api.post(`/tickets/${id}/attachments`, fd);
            setFiles([]);
            await load();
        } catch (e) {
            alert(e?.response?.data?.message || 'Не удалось загрузить файлы');
        }
    }

    async function doCancel(){
        if (!confirm('Отменить заявку?')) return;
        setBusy(true);
        try { await api.post(`/tickets/${id}/cancel`); await load(); }
        finally { setBusy(false); }
    }

    async function doDelete(){
        if (!confirm('Удалить заявку безвозвратно?')) return;
        setBusy(true);
        try { await api.delete(`/tickets/${id}`); nav('/tickets/me', { replace:true }); }
        finally { setBusy(false); }
    }

    if (loadErr) {
        return (
            <div className="container">
                <div className="card" style={{display:'grid', gap:8}}>
                    <div className="error" role="alert">{loadErr}</div>
                    <div style={{display:'flex', gap:8}}>
                        <button className="btn" onClick={load}>Повторить</button>
                        <Link to="/tickets/me" className="btn">К списку</Link>
                    </div>
                </div>
            </div>
        );
    }

    if (!ticket) return <div className="container"><div className="card">Загрузка…</div></div>;

    const badgeStyle = {
        display:'inline-block', padding:'2px 8px', borderRadius:12, fontSize:12,
        background: BADGE[ticket.status]?.bg, border:`1px solid ${BADGE[ticket.status]?.br}`
    };

    return (
        <div className="container">
            <div className="card" style={{display:'grid', gap:12}}>
                <div style={{display:'flex', alignItems:'baseline', gap:8}}>
                    <h2 className="h2" style={{margin:0}}>{ticket.title}</h2>
                    <span style={badgeStyle}>{ticket.status}</span>
                    <span style={{marginLeft:'auto', fontSize:12, color:'#6b7280'}}>
            {new Date(ticket.createdAt).toLocaleString()}
          </span>
                </div>

                <div style={{color:'#374151'}}>{ticket.description || '—'}</div>

                {/* Действия */}
                <div style={{display:'flex', gap:8}}>
                    {!isFinal && <button className="btn" onClick={doCancel} disabled={busy}>Отменить</button>}
                    {isAdmin && <button className="btn danger" onClick={doDelete} disabled={busy}>Удалить</button>}
                </div>

                {/* Вложения */}
                <div>
                    <h3 style={{margin:'8px 0'}}>Вложения</h3>
                    {ticket.attachments?.length ? (
                        <ul>
                            {ticket.attachments.map((a, idx) => (
                                <li key={idx}>
                                    <a href={`http://localhost:4000${a.url}`} target="_blank" rel="noreferrer">
                                        {a.originalName} ({Math.round(a.size/1024)} КБ)
                                    </a>
                                </li>
                            ))}
                        </ul>
                    ) : <div className="helper">Нет вложений</div>}
                    {!isFinal && (
                        <form onSubmit={uploadFiles} style={{display:'flex', gap:8, alignItems:'center', marginTop:8}}>
                            <input type="file" multiple onChange={e=>setFiles(e.target.files)} />
                            <button className="btn">Загрузить</button>
                        </form>
                    )}
                </div>

                {/* Комментарии */}
                <div>
                    <h3 style={{margin:'8px 0'}}>Комментарии</h3>
                    {comments.length ? (
                        <ul style={{listStyle:'none', padding:0, margin:0, display:'grid', gap:8}}>
                            {comments.map(c => (
                                <li key={c._id} style={{border:'1px solid var(--border)', borderRadius:10, padding:10}}>
                                    <div style={{fontWeight:600}}>{c.author?.name}</div>
                                    <div style={{marginTop:4}}>{c.body}</div>
                                    <div className="helper">{new Date(c.createdAt).toLocaleString()}</div>
                                </li>
                            ))}
                        </ul>
                    ) : <div className="helper">Комментариев пока нет</div>}

                    {!isFinal && (
                        <form onSubmit={e=>addComment(e)} style={{display:'grid', gap:8, marginTop:8}}>
                            <textarea rows={3} className="input" value={text} onChange={e=>setText(e.target.value)} placeholder="Добавить комментарий..." />
                            <button className="btn primary">Отправить</button>
                        </form>
                    )}
                    {isFinal && <div className="helper" style={{marginTop:8}}>Заявка завершена, добавление комментариев ограничено.</div>}
                </div>
            </div>
        </div>
    );
}
