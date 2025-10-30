// routes/adminUserRoutes.js
import { Router } from 'express';
import { auth } from '../middleware/auth.js';
import { listUsers, changeRole, deleteUser } from '../controllers/adminUserController.js';

const r = Router();

r.get('/', auth(['admin']), listUsers);
r.patch('/:id/role', auth(['admin']), changeRole);
r.delete('/:id', auth(['admin']), deleteUser);

export default r;
