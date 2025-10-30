import jwt from 'jsonwebtoken';

export const auth = (roles = []) => {
    const allowed = Array.isArray(roles) ? roles : [roles];
    return (req, res, next) => {
        try {
            const header = req.headers.authorization || '';
            const token = header.startsWith('Bearer ') ? header.slice(7) : null;
            if (!token) return res.status(401).json({ message: 'No token' });

            const payload = jwt.verify(token, process.env.JWT_SECRET);
            req.user = payload; // { id, role, name, email }
            if (allowed.length && !allowed.includes(req.user.role)) {
                return res.status(403).json({ message: 'Forbidden' });
            }
            next();
        } catch (e) {
            return res.status(401).json({ message: 'Invalid token' });
        }
    };
};
