// src/pages/Faq.jsx
import { Link } from 'react-router-dom';

export default function Faq() {
    const items = [
        {
            q: 'Как создать заявку?',
            a: 'Перейдите в «Создать заявку» и заполните тему, описание, приоритет. При необходимости приложите скриншоты/файлы. После отправки вам будет присвоен ID заявки.'
        },
        {
            q: 'Где посмотреть статус?',
            a: 'Откройте «Мои заявки». В списке отобразится ваш идентификатор, дата и текущий статус (open / in_progress / resolved / closed).'
        },
        {
            q: 'Как отменить (удалить) свою заявку?',
            a: 'Зайдите в «Мои заявки», откройте нужную карточку и нажмите «Удалить». Подтвердите действие — запись удалится и из системы, и из Google Sheets.'
        },
        {
            q: 'Как прикрепить файлы?',
            a: 'На форме создания заявки воспользуйтесь блоком «Вложения». Поддерживаются файлы изображений и PDF до 10 МБ.'
        },
        {
            q: 'Как быстро отвечают?',
            a: 'Обычно в течение рабочего дня (Пн–Пт 09:00–18:00, Алматы). Уведомления об изменениях статуса приходят в боте и email.'
        }
    ];

    return (
        <div className="container" style={{maxWidth: 920, margin: '0 auto'}}>
            <div className="card" style={{marginBottom: 12}}>
                <div style={{display:'flex', alignItems:'center', gap:12}}>
                    <img
                        src="/astrobt-logo.png"
                        alt="Astro BT"
                        onError={(e)=>{ e.currentTarget.style.display='none'; }}
                        style={{width:40, height:40, objectFit:'contain'}}
                    />
                    <div>
                        <div style={{fontSize:22, fontWeight:700}}>Вопросы и ответы (FAQ)</div>
                        <div style={{color:'#475569'}}>Короткие инструкции по работе с HelpDesk</div>
                    </div>
                    <div style={{marginLeft:'auto', display:'flex', gap:8}}>
                        <Link className="btn" to="/">На главную</Link>
                        <Link className="btn primary" to="/tickets/new">Создать заявку</Link>
                    </div>
                </div>
            </div>

            <div className="card" style={{display:'grid', gap:8}}>
                {items.map((it, idx) => (
                    <details key={idx} className="faq-item" open={idx === 0}>
                        <summary style={{
                            cursor:'pointer',
                            fontWeight:700,
                            padding:'10px 0'
                        }}>
                            {it.q}
                        </summary>
                        <div style={{color:'#475569', lineHeight:1.7}}>
                            {it.a}
                        </div>
                        {idx < items.length - 1 && <hr style={{margin:'12px 0', borderColor:'#e5e7eb'}}/>}
                    </details>
                ))}
            </div>

            <div className="card" style={{marginTop:12}}>
                <div style={{fontWeight:700, marginBottom:6}}>Не нашли ответ?</div>
                <div className="helper" style={{marginBottom:10}}>
                    Создайте заявку — подробно опишите вопрос и приложите материалы.
                </div>
                <Link className="btn primary" to="/tickets/new">Новая заявка</Link>
            </div>
        </div>
    );
}
