import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const makeToken = (u) =>
    jwt.sign(
        { id: u._id, role: u.role, name: u.name, email: u.email },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES || '7d' }
    );

export const register = async (req, res) => {
    const { name, email, password } = req.body || {};
    if (!name || !email || !password) return res.status(400).json({ message: 'name, email, password are required' });
    if (password.length < 8) return res.status(400).json({ message: 'Password must be at least 8 characters' });

    const exists = await User.findOne({ email });
    if (exists) return res.status(409).json({ message: 'Email already in use' });

    const user = await User.create({ name, email, password });
    const token = makeToken(user);
    res.status(201).json({
        token,
        user: { id: user._id, name: user.name, email: user.email, role: user.role }
    });
};

export const login = async (req, res) => {
    const { email, password } = req.body || {};
    if (!email || !password) return res.status(400).json({ message: 'email and password are required' });

    const user = await User.findOne({ email });
    if (!user || !(await user.compare(password))) {
        return res.status(401).json({ message: 'Invalid credentials' });
    }
    const token = makeToken(user);
    res.json({
        token,
        user: { id: user._id, name: user.name, email: user.email, role: user.role }
    });
};

export const me = async (req, res) => {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
};
