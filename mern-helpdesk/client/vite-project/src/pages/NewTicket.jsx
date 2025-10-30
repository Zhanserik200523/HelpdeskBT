import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';

const MAX_TITLE = 200;
const MAX_DESC = 5000;
const MAX_FILES = 5;
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const ALLOWED = new Set([
    'image/jpeg', 'image/png', 'image/webp', 'image/gif',
    'application/pdf'
]);

function fmtSize(b){ if(b<1024) return `${b} Б`; if(b<1024*1024) return `${(b/1024).toFixed(1)} КБ`; return `${(b/1024/1024).toFixed(1)} МБ`; }
function isImg(f){ return f.type.startsWith('image/'); }

export default function NewTicket() {
    const nav = useNavigate();
    const [title,setTitle] = useState('');
    const [description,setDescription] = useState('');
    const [priority,setPriority] = useState('low');

    const [files,setFiles] = useState([]);
    const [err,setErr] = useState('');
    const [fileErr,setFileErr] = useState('');
    const [loading,setLoading] = useState(false);
    const titleValid = title.trim().length >= 3 && title.trim().length <= MAX_TITLE;
    const descValid = description.length <= MAX_DESC;

    function addFiles(list){
        setFileErr('');
        const incoming = Array.from(list || []);
        let merged = [...files, ...incoming];

        const errors = [];
        // фильтруем по типу/размеру
        merged = merged.filter(f => {
            if (!ALLOWED.has(f.type)) { errors.push(`Файл ${f.name}: недопустимый тип`); return false; }
            if (f.size > MAX_FILE_SIZE) { errors.push(`Файл ${f.name}: больше 10 МБ`); return false; }
            return true;
        });

        if (merged.length > MAX_FILES) {
            errors.push(`Не более ${MAX_FILES} файлов`);
            merged = merged.slice(0, MAX_FILES);
        }
        setFiles(merged);
        if (errors.length) setFileErr(errors.join('; '));
    }

    function removeFile(idx){
        setFiles(prev => prev.filter((_,i)=>i!==idx));
    }

    async function onSubmit(e){
        e.preventDefault();
        setErr('');
        setFileErr('');
        if (!titleValid || !descValid) return;

        setLoading(true);
        try {
            // 1) создать заявку
            const { data: ticket } = await api.post('/tickets', {
                title: title.trim(), description, priority
            });

            // 2) вложения
            if (files.length) {
                const fd = new FormData();
                files.forEach(f => fd.append('files', f));
                await api.post(`/tickets/${ticket._id}/attachments`, fd);
            }

            nav(`/tickets/${ticket._id}`);
        } catch (e) {
            setErr(e.response?.data?.message || 'Не удалось создать заявку');
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="container">
            <div className="card">
                <h2 className="h2">Новая заявка</h2>

                {err && <div className="error" role="alert">{err}</div>}

                <form onSubmit={onSubmit} noValidate style={{display:'grid', gap:10}}>
                    {/* Тема */}
                    <div className="field">
                        <label htmlFor="title">Тема</label>
                        <input
                            id="title"
                            className={`input ${!titleValid && title ? 'err':''}`}
                            placeholder="Коротко опишите проблему"
                            value={title}
                            onChange={e=>setTitle(e.target.value.slice(0, MAX_TITLE))}
                            aria-invalid={!titleValid && !!title}
                        />
                        <div className="helper">
                            От 3 до {MAX_TITLE} символов • {title.length}/{MAX_TITLE}
                        </div>
                    </div>

                    {/* Описание */}
                    <div className="field">
                        <label htmlFor="desc">Описание</label>
                        <textarea
                            id="desc"
                            className={`input ${!descValid ? 'err':''}`}
                            rows={6}
                            placeholder="Подробности, как воспроизвести, что уже пробовали…"
                            value={description}
                            onChange={e=>setDescription(e.target.value.slice(0, MAX_DESC))}
                            aria-invalid={!descValid}
                        />
                        <div className="helper">{description.length}/{MAX_DESC}</div>
                    </div>

                    {/* Приоритет */}
                    <div className="field">
                        <label htmlFor="priority">Приоритет</label>
                        <select id="priority" className="input" value={priority} onChange={e=>setPriority(e.target.value)}>
                            <option value="low">Низкий</option>
                            <option value="medium">Средний</option>
                            <option value="high">Высокий</option>
                        </select>
                    </div>

                    {/* Вложения */}
                    <div className="field">
                        <label>Вложения</label>
                        <input type="file" multiple onChange={e=>addFiles(e.target.files)} />
                        {fileErr && <div className="helper" style={{color:'#b91c1c'}}>{fileErr}</div>}

                        {files.length > 0 && (
                            <div style={{display:'grid', gap:8, gridTemplateColumns:'repeat(auto-fill, minmax(180px, 1fr))', marginTop:8}}>
                                {files.map((f,idx)=>(
                                    <div key={idx} style={{border:'1px solid var(--border)', borderRadius:10, padding:8}}>
                                        <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:6}}>
                                            <div style={{fontSize:13, fontWeight:600, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', maxWidth:120}} title={f.name}>{f.name}</div>
                                            <button type="button" className="eye" onClick={()=>removeFile(idx)} title="Удалить">✖</button>
                                        </div>
                                        {isImg(f) ? (
                                            <img
                                                src={URL.createObjectURL(f)}
                                                alt={f.name}
                                                style={{width:'100%', height:100, objectFit:'cover', borderRadius:8}}
                                                onLoad={e=>URL.revokeObjectURL(e.currentTarget.src)}
                                            />
                                        ) : (
                                            <div className="helper">Тип: {f.type || 'неизв.'}</div>
                                        )}
                                        <div className="helper">Размер: {fmtSize(f.size)}</div>
                                    </div>
                                ))}
                            </div>
                        )}
                        <div className="helper">Допустимые: JPG/PNG/WebP/GIF, PDF • до 10 МБ • максимум {MAX_FILES} файлов</div>
                    </div>

                    {/* Кнопка */}
                    <div style={{display:'flex', justifyContent:'flex-end'}}>
                        <button className="btn primary" disabled={!titleValid || !descValid || loading}>
                            {loading ? <><span className="spin"></span> Создаём…</> : 'Создать'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
