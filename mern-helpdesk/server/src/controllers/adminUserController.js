// controllers/adminUserController.js
import User from '../models/User.js';

const allowedRoles = ['user', 'agent', 'admin'];

// GET /api/admin/users?search=&page=1&limit=20
export const listUsers = async (req, res) => {
    const { search = '', page = 1, limit = 20 } = req.query;
    const q = search.trim();
    const filter = q
        ? { $or: [{ email: { $regex: q, $options: 'i' } }, { name: { $regex: q, $options: 'i' } }] }
        : {};

    const pageNum = Math.max(1, Number(page));
    const lim = Math.min(100, Math.max(1, Number(limit)));
    const skip = (pageNum - 1) * lim;

    const [items, total] = await Promise.all([
        User.find(filter)
            .select('_id name email role createdAt')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(lim)
            .lean(),
        User.countDocuments(filter),
    ]);

    res.json({ items, total, page: pageNum, limit: lim });
};

// PATCH /api/admin/users/:id/role { role }
export const changeRole = async (req, res) => {
    const { id } = req.params;
    const { role } = req.body || {};

    if (!allowedRoles.includes(role)) {
        return res.status(400).json({ message: 'Invalid role' });
    }

    const target = await User.findById(id);
    if (!target) return res.status(404).json({ message: 'User not found' });

    // запрет понижать себя
    if (target._id.toString() === req.user.id && role !== 'admin') {
        return res.status(409).json({ message: 'You cannot demote yourself' });
    }

    // запрет понижать последнего админа
    if (target.role === 'admin' && role !== 'admin') {
        const otherAdmins = await User.countDocuments({ _id: { $ne: target._id }, role: 'admin' });
        if (otherAdmins === 0) {
            return res.status(409).json({ message: 'Cannot demote the last admin' });
        }
    }

    target.role = role;
    await target.save();
    res.json({ message: 'Role updated', user: { id: target._id, role: target.role } });
};

// DELETE /api/admin/users/:id
export const deleteUser = async (req, res) => {
    const { id } = req.params;

    // запрет удалять себя
    if (id === req.user.id) {
        return res.status(409).json({ message: 'You cannot delete yourself' });
    }

    const target = await User.findById(id);
    if (!target) return res.status(404).json({ message: 'User not found' });

    // запрет удалять последнего админа
    if (target.role === 'admin') {
        const otherAdmins = await User.countDocuments({ _id: { $ne: target._id }, role: 'admin' });
        if (otherAdmins === 0) {
            return res.status(409).json({ message: 'Cannot delete the last admin' });
        }
    }

    await User.deleteOne({ _id: id });
    res.json({ message: 'User deleted' });
};
