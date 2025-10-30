import Comment from '../models/Comment.js';
import Ticket from '../models/Ticket.js';

export const addComment = async (req, res) => {
    const { ticketId, body } = req.body || {};
    if (!ticketId || !body) return res.status(400).json({ message: 'ticketId and body are required' });

    const t = await Ticket.findById(ticketId);
    if (!t) return res.status(404).json({ message: 'Ticket not found' });

    const isOwner = t.createdBy.toString() === req.user.id;
    const isStaff = ['agent','admin'].includes(req.user.role);
    if (!isOwner && !isStaff) return res.status(403).json({ message: 'Forbidden' });

    const c = await Comment.create({ ticket: t._id, author: req.user.id, body: String(body).trim() });
    const populated = await c.populate('author', 'name role');
    res.status(201).json(populated);
};

export const listComments = async (req, res) => {
    const { ticketId } = req.params;

    const t = await Ticket.findById(ticketId);
    if (!t) return res.status(404).json({ message: 'Ticket not found' });

    const isOwner = t.createdBy.toString() === req.user.id;
    const isStaff = ['agent','admin'].includes(req.user.role);
    if (!isOwner && !isStaff) return res.status(403).json({ message: 'Forbidden' });

    const items = await Comment.find({ ticket: ticketId })
        .populate('author', 'name role')
        .sort('createdAt');

    res.json(items);
};
