import { Router } from 'express';
import { auth } from '../middleware/auth.js';
import { addComment, listComments } from '../controllers/commentController.js';

const r = Router();
r.post('/', auth(), addComment);
r.get('/:ticketId', auth(), listComments);

export default r;
