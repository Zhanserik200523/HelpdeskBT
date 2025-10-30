import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { connectDB } from './config/db.js';
import healthRoutes from './routes/health.js';
import { notFound, errorHandler } from './middleware/error.js';
import authRoutes from './routes/authRoutes.js';
import ticketRoutes from './routes/ticketRoutes.js';
import commentRoutes from './routes/commentRoutes.js';
import adminUserRoutes from './routes/adminUserRoutes.js';

const app = express();
// в твоём index/server файле



app.use(cors({ origin: process.env.CORS_ORIGIN, credentials: true }));
app.use(express.json({ limit: '2mb' }));
app.use(cookieParser());

app.use('/uploads', express.static('uploads'));

app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/tickets', ticketRoutes);
app.use('/api/comments', commentRoutes);
app.use('/api/admin/users', adminUserRoutes);
app.use(notFound);
app.use(errorHandler);

const start = async () => {
    await connectDB();
    app.listen(process.env.PORT, () => {
        console.log(`🚀 Server ready on http://localhost:${process.env.PORT}`);
    });
};
start();
