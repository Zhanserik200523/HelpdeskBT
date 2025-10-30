import { Router } from 'express';
const r = Router();

r.get('/', (req, res) => {
    res.json({
        ok: true,
        service: 'helpdesk-api',
        time: new Date().toISOString()
    });
});

export default r;
