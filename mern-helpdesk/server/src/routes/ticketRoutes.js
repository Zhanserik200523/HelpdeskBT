import { Router } from 'express';
import { auth } from '../middleware/auth.js';
import {
    addAttachments, cancelTicket,
    createTicket, deleteTicket,
    getAllTickets,
    getMyTickets,
    getTicket,
    updateTicket
} from '../controllers/ticketController.js';
import {upload} from "../utils/upload.js";

const r = Router();

r.post('/', auth(), createTicket);
r.get('/me', auth(), getMyTickets);
r.get('/:id', auth(), getTicket);
r.get('/', auth(['agent','admin']), getAllTickets);
r.patch('/:id', auth(), updateTicket);

r.post('/:id/attachments', auth(), upload.array('files', 5), addAttachments);


r.post('/:id/cancel', auth(), cancelTicket);
r.delete('/:id', auth(['admin']), deleteTicket);

export default r;
