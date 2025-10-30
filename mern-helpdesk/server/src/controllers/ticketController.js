// server/src/controllers/ticketController.js

import mongoose from 'mongoose';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import Ticket from '../models/Ticket.js';
import Comment from '../models/Comment.js';
import User from '../models/User.js';
import { sendMail, tplNewTicketForStaff, tplNewTicketForUser, tplStatusChanged, tplAssignedTo } from '../utils/mailer.js';


const __filename = fileURLToPath(import.meta.url);
const __dirname  = path.dirname(__filename);
const ROOT_DIR   = path.resolve(__dirname, '..', '..');
const UPLOAD_DIR = path.join(ROOT_DIR, 'uploads');

// ===== POST /api/tickets =====
// export const createTicket = async (req, res) => {
//     const { title, description, priority } = req.body || {};
//     if (!title) return res.status(400).json({ message: 'title is required' });
//
//     const ticket = await Ticket.create({
//         title: String(title).trim(),
//         description: description || '',
//         priority: ['low','medium','high'].includes(priority) ? priority : 'low',
//         createdBy: req.user.id
//     });
//
//     res.status(201).json(ticket);
// };
export const createTicket = async (req, res) => {
    const { title, description, priority } = req.body || {};
    if (!title) return res.status(400).json({ message: 'title is required' });

    const ticket = await Ticket.create({
        title: String(title).trim(),
        description: description || '',
        priority: ['low','medium','high'].includes(priority) ? priority : 'low',
        createdBy: req.user.id
    });

    // Подтянем автора и отправим уведомления (не блокируем ответ пользователю)
    const populated = await Ticket.findById(ticket._id)
        .populate('createdBy assignedTo', 'name email role');

    // fire-and-forget
    (async () => {
        try {
            // 1) авторам
            const mailToUser = populated.createdBy?.email;
            if (mailToUser) {
                const { subject, html, text } = tplNewTicketForUser(populated);
                await sendMail({ to: mailToUser, subject, html, text });
            }

            // 2) сотрудникам: общий ящик или всем agent/admin
            const commonStaff = (process.env.MAIL_TO_STAFF || '').trim();
            if (commonStaff) {
                const { subject, html, text } = tplNewTicketForStaff(populated);
                await sendMail({ to: commonStaff, subject, html, text });
            } else {
                const staff = await User.find({ role: { $in: ['agent','admin'] } }).select('email -_id');
                const emails = staff.map(s => s.email).filter(Boolean);
                if (emails.length) {
                    const { subject, html, text } = tplNewTicketForStaff(populated);
                    // bcc, чтобы не раскрывать адреса
                    await sendMail({ to: populated.createdBy?.email || undefined, bcc: emails, subject, html, text });
                }
            }
        } catch (_) {}
    })();

    res.status(201).json(populated);
};


// ===== GET /api/tickets/me =====
export const getMyTickets = async (req, res) => {
    const { status, priority, q } = req.query;

    const page  = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 100);

    const filter = { createdBy: req.user.id };
    if (status)   filter.status = status;
    if (priority) filter.priority = priority;
    if (q)        filter.title = { $regex: q, $options: 'i' };

    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
        Ticket.find(filter).sort('-createdAt').skip(skip).limit(limit),
        Ticket.countDocuments(filter)
    ]);

    res.json({ items, total, page, limit });
};

// ===== GET /api/tickets/:id =====
export const getTicket = async (req, res) => {
    const t = await Ticket.findById(req.params.id)
        .populate('createdBy assignedTo', 'name email role');
    if (!t) return res.status(404).json({ message: 'Ticket not found' });

    // корректная проверка владельца для populated/неpopulated createdBy
    const createdById = (t.createdBy?._id ?? t.createdBy).toString();
    const isOwner = createdById === req.user.id;
    const isStaff = ['agent','admin'].includes(req.user.role);

    if (!isOwner && !isStaff) {
        return res.status(403).json({ message: 'Forbidden' });
    }

    res.json(t);
};

// ===== PATCH /api/tickets/:id =====
// export const updateTicket = async (req, res) => {
//     const t = await Ticket.findById(req.params.id);
//     if (!t) return res.status(404).json({ message: 'Not found' });
//
//     const isOwner = t.createdBy.toString() === req.user.id;
//     const isStaff = ['agent','admin'].includes(req.user.role);
//
//     if (!isOwner && !isStaff) return res.status(403).json({ message: 'Forbidden' });
//
//     if (!isStaff) {
//         // пользователь может править только в статусе open и только свои поля
//         if (t.status !== 'open') {
//             return res.status(400).json({ message: 'Cannot edit when status is not open' });
//         }
//         const { title, description, priority } = req.body || {};
//         if (title !== undefined) t.title = String(title).trim();
//         if (description !== undefined) t.description = String(description);
//         if (priority !== undefined) {
//             const ok = ['low','medium','high'].includes(priority);
//             if (!ok) return res.status(400).json({ message: 'Invalid priority' });
//             t.priority = priority;
//         }
//     } else {
//         // сотрудник/админ
//         const { title, description, priority, status, assignedTo } = req.body || {};
//         if (title !== undefined) t.title = String(title).trim();
//         if (description !== undefined) t.description = String(description);
//         if (priority !== undefined) {
//             const ok = ['low','medium','high'].includes(priority);
//             if (!ok) return res.status(400).json({ message: 'Invalid priority' });
//             t.priority = priority;
//         }
//         if (status !== undefined) {
//             const ok = ['open','in_progress','resolved','closed','cancelled'].includes(status); // + cancelled
//             if (!ok) return res.status(400).json({ message: 'Invalid status' });
//             t.status = status;
//         }
//         if (assignedTo !== undefined) {
//             if (assignedTo === null || assignedTo === '') t.assignedTo = null;
//             else if (assignedTo === 'self') t.assignedTo = req.user.id;
//             else if (mongoose.Types.ObjectId.isValid(assignedTo)) t.assignedTo = assignedTo;
//             else return res.status(400).json({ message: 'Invalid assignedTo' });
//         }
//     }
//
//     await t.save();
//     const populated = await t.populate('createdBy assignedTo', 'name email role');
//     res.json(populated);
// };

export const updateTicket = async (req, res) => {
    const t = await Ticket.findById(req.params.id);
    if (!t) return res.status(404).json({ message: 'Not found' });

    const isOwner = t.createdBy.toString() === req.user.id;
    const isStaff = ['agent','admin'].includes(req.user.role);
    if (!isOwner && !isStaff) return res.status(403).json({ message: 'Forbidden' });

    const prevStatus = t.status;
    const prevAssignee = t.assignedTo?.toString?.() || null;

    if (!isStaff) {
        if (t.status !== 'open') return res.status(400).json({ message: 'Cannot edit when status is not open' });
        const { title, description, priority } = req.body || {};
        if (title !== undefined) t.title = String(title).trim();
        if (description !== undefined) t.description = String(description);
        if (priority !== undefined) {
            const ok = ['low','medium','high'].includes(priority);
            if (!ok) return res.status(400).json({ message: 'Invalid priority' });
            t.priority = priority;
        }
    } else {
        const { title, description, priority, status, assignedTo } = req.body || {};
        if (title !== undefined) t.title = String(title).trim();
        if (description !== undefined) t.description = String(description);
        if (priority !== undefined) {
            const ok = ['low','medium','high'].includes(priority);
            if (!ok) return res.status(400).json({ message: 'Invalid priority' });
            t.priority = priority;
        }
        if (status !== undefined) {
            const ok = ['open','in_progress','resolved','closed','cancelled'].includes(status);
            if (!ok) return res.status(400).json({ message: 'Invalid status' });
            t.status = status;
        }
        if (assignedTo !== undefined) {
            if (assignedTo === null || assignedTo === '') t.assignedTo = null;
            else if (assignedTo === 'self') t.assignedTo = req.user.id;
            else if (mongoose.Types.ObjectId.isValid(assignedTo)) t.assignedTo = assignedTo;
            else return res.status(400).json({ message: 'Invalid assignedTo' });
        }
    }

    await t.save();
    const populated = await t.populate('createdBy assignedTo','name email role');

    // fire-and-forget уведомления
    (async () => {
        try {
            // статус поменялся → письмо автору
            if (req.body?.status && req.body.status !== prevStatus) {
                const mailToUser = populated.createdBy?.email;
                if (mailToUser) {
                    const { subject, html, text } = tplStatusChanged(populated, prevStatus);
                    await sendMail({ to: mailToUser, subject, html, text });
                }
            }

            // назначение изменено → письмо новому исполнителю
            const newAssignee = populated.assignedTo?._id?.toString?.() || null;
            if (req.body?.assignedTo !== undefined && newAssignee && newAssignee !== prevAssignee) {
                const email = populated.assignedTo?.email;
                if (email) {
                    const { subject, html, text } = tplAssignedTo(populated, populated.assignedTo);
                    await sendMail({ to: email, subject, html, text });
                }
            }
        } catch (_) {}
    })();

    res.json(populated);
};

// ===== POST /api/tickets/:id/attachments =====
export const addAttachments = async (req, res) => {
    const t = await Ticket.findById(req.params.id);
    if (!t) return res.status(404).json({ message: 'Ticket not found' });

    const isOwner = t.createdBy.toString() === req.user.id;
    const isStaff = ['agent','admin'].includes(req.user.role);
    if (!isOwner && !isStaff) return res.status(403).json({ message: 'Forbidden' });

    const MAX_TOTAL = 5;
    const incoming = req.files || [];
    if (!incoming.length) return res.status(400).json({ message: 'No files uploaded' });

    if ((t.attachments?.length || 0) + incoming.length > MAX_TOTAL) {
        return res.status(400).json({ message: `Attachments limit exceeded (${MAX_TOTAL})` });
    }

    const added = incoming.map(f => ({
        filename: f.filename,
        originalName: f.originalname,
        mime: f.mimetype,
        size: f.size,
        url: `/uploads/${f.filename}`
    }));

    t.attachments.push(...added);
    await t.save();

    res.status(201).json({ attachments: added, total: t.attachments.length });
};

// ===== GET /api/tickets (для staff) =====
export const getAllTickets = async (req, res) => {
    const page  = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit,10)||10,1),100);
    const { status, priority, q } = req.query;

    const filter = {};
    if (status)   filter.status = status;
    if (priority) filter.priority = priority;
    if (q)        filter.title = { $regex: q, $options: 'i' };

    const skip = (page-1)*limit;
    const [items,total] = await Promise.all([
        Ticket.find(filter)
            .populate('createdBy assignedTo','name email role')
            .sort('-createdAt').skip(skip).limit(limit),
        Ticket.countDocuments(filter)
    ]);

    res.json({ items, total, page, limit });
};

// ===== POST /api/tickets/:id/cancel =====
export const cancelTicket = async (req, res) => {
    const t = await Ticket.findById(req.params.id);
    if (!t) return res.status(404).json({ message: 'Not found' });

    const isOwner = t.createdBy.toString() === req.user.id;
    const isStaff = ['agent','admin'].includes(req.user.role);
    if (!isOwner && !isStaff) return res.status(403).json({ message: 'Forbidden' });

    if (!isStaff && ['resolved','closed','cancelled'].includes(t.status)) {
        return res.status(400).json({ message: 'Ticket already finalized' });
    }

    t.status = 'cancelled';
    t.cancelledAt = new Date();
    t.cancelledBy = req.user.id;
    await t.save();

    const populated = await t.populate('createdBy assignedTo','name email role');
    res.json(populated);
};

// ===== DELETE /api/tickets/:id (admin only) =====
export const deleteTicket = async (req, res) => {
    if (req.user.role !== 'admin') return res.status(403).json({ message: 'Admins only' });

    const t = await Ticket.findById(req.params.id);
    if (!t) return res.status(404).json({ message: 'Not found' });

    // удалить файлы-вложения с диска (мягко: если файла нет — не падаем)
    const attachments = Array.isArray(t.attachments) ? t.attachments : [];
    await Promise.all(
        attachments.map(async (a) => {
            const filename = a?.filename || (a?.url ? a.url.split('/').pop() : null);
            if (!filename) return;
            const filePath = path.join(UPLOAD_DIR, filename);
            await fs.promises.unlink(filePath).catch(() => {});
        })
    );

    await Comment.deleteMany({ ticket: t._id });
    await Ticket.deleteOne({ _id: t._id });

    res.json({ ok: true });
};
