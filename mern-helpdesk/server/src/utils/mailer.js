// utils/mailer.js
import 'dotenv/config';
import nodemailer from 'nodemailer';

const enabled = String(process.env.MAIL_ENABLED || '').toLowerCase() === 'true';
const forceTo = (process.env.DEV_FORCE_TO || '').trim();
const staffInbox = (process.env.MAIL_TO_STAFF || '').trim();

console.log('[MAIL] enabled =', enabled, '| host =', process.env.MAIL_HOST, '| user =', process.env.MAIL_USER);

let transporter = null;
if (enabled) {
    transporter = nodemailer.createTransport({
        host: process.env.MAIL_HOST,
        port: Number(process.env.MAIL_PORT || 587),
        secure: String(process.env.MAIL_SECURE || 'false') === 'true',
        auth: (process.env.MAIL_USER && process.env.MAIL_PASS)
            ? { user: process.env.MAIL_USER, pass: process.env.MAIL_PASS }
            : undefined,
    });

    transporter.verify()
        .then(() => console.log('[MAIL] ✅ SMTP verified'))
        .catch(err => console.error('[MAIL] ❌ VERIFY ERROR:', err?.message || err));
}

export async function sendMail({ to, subject, html, text, bcc }) {
    if (!enabled) {
        console.log('[MAIL] skipped (disabled)');
        return { skipped: true };
    }
    if (!transporter) {
        console.error('[MAIL] ERROR: transporter is not initialized (check SMTP creds)');
        return { ok: false, error: 'Transport not initialized' };
    }

    // ----- Роутинг получателей -----
    // 1) принудительно переадресовать ВСЁ (для отладки)
    if (forceTo) {
        console.log('[MAIL] DEV_FORCE_TO active → redirecting all mail to', forceTo);
        to = forceTo;
        bcc = undefined; // чтобы случайно не раскрывать список получателей
    }

    // 2) если нет адресатов — попробуем общий ящик саппорта
    if (!to && (!bcc || (Array.isArray(bcc) && bcc.length === 0))) {
        if (staffInbox) {
            console.log('[MAIL] no recipients → using MAIL_TO_STAFF:', staffInbox);
            to = staffInbox;
        }
    }

    // 3) если всё ещё никому — логируем и выходим
    if (!to && (!bcc || (Array.isArray(bcc) && bcc.length === 0))) {
        console.log('[MAIL] skipped: no recipients (to/bcc empty)');
        return { skipped: true };
    }

    const from = process.env.MAIL_FROM || 'HelpDesk <no-reply@localhost>';
    try {
        console.log('[MAIL] TRY SEND →', { to, bcc, subject });
        const info = await transporter.sendMail({ from, to, bcc, subject, html, text });
        console.log('[MAIL] SENT OK → id:', info.messageId);
        return { ok: true, messageId: info.messageId };
    } catch (e) {
        console.error('MAIL ERROR:', e?.message || e);
        return { ok: false, error: e?.message || String(e) };
    }
}

/* ---------- Шаблоны ---------- */

const appUrl = process.env.APP_BASE_URL || 'http://localhost:5173';

export function tplNewTicketForStaff(t) {
    const url = `${appUrl}/tickets/${t._id}`;
    return {
        subject: `🆕 Новая заявка: ${t.title}`,
        html: `
      <h2>Новая заявка</h2>
      <p><b>Тема:</b> ${escapeHtml(t.title)}</p>
      <p><b>Приоритет:</b> ${t.priority}</p>
      <p><b>Автор:</b> ${escapeHtml(t.createdBy?.name || '')} (${t.createdBy?.email || ''})</p>
      <p><b>Описание:</b><br/>${escapeHtml(t.description || '').replace(/\n/g,'<br/>')}</p>
      <p><a href="${url}">Открыть в HelpDesk</a></p>
    `,
        text:
            `Новая заявка
Тема: ${t.title}
Приоритет: ${t.priority}
Автор: ${t.createdBy?.name || ''} (${t.createdBy?.email || ''})
Описание:
${t.description || ''}

Открыть: ${url}`
    };
}

export function tplNewTicketForUser(t) {
    const url = `${appUrl}/tickets/${t._id}`;
    return {
        subject: `Заявка создана: ${t.title}`,
        html: `
      <h2>Ваша заявка создана</h2>
      <p>Статус: <b>${t.status}</b></p>
      <p>Приоритет: <b>${t.priority}</b></p>
      <p><a href="${url}">Открыть заявку</a></p>
    `,
        text:
            `Ваша заявка создана
Статус: ${t.status}
Приоритет: ${t.priority}
Открыть: ${url}`
    };
}

export function tplStatusChanged(t, prevStatus) {
    const url = `${appUrl}/tickets/${t._id}`;
    return {
        subject: `Статус изменён: ${t.title} (${prevStatus} → ${t.status})`,
        html: `
      <h2>Статус изменён</h2>
      <p><b>${escapeHtml(t.title)}</b></p>
      <p>${prevStatus} → <b>${t.status}</b></p>
      <p><a href="${url}">Открыть заявку</a></p>
    `,
        text:
            `Статус изменён
${t.title}
${prevStatus} → ${t.status}
Открыть: ${url}`
    };
}

export function tplAssignedTo(t) {
    const url = `${appUrl}/tickets/${t._id}`;
    return {
        subject: `Вам назначена заявка: ${t.title}`,
        html: `
      <h2>Новая назначенная заявка</h2>
      <p><b>${escapeHtml(t.title)}</b></p>
      <p>Приоритет: ${t.priority}</p>
      <p><a href="${url}">Открыть заявку</a></p>
    `,
        text:
            `Вам назначена заявка
${t.title}
Приоритет: ${t.priority}
Открыть: ${url}`
    };
}

function escapeHtml(s='') {
    return s.replace(/[&<>"']/g, ch =>
        ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch])
    );
}
