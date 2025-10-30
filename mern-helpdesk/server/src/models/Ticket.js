import mongoose from 'mongoose';

const attachmentSchema = new mongoose.Schema({
    filename: { type: String, required: true },
    originalName: { type: String, required: true },
    mime: { type: String, required: true },
    size: { type: Number, required: true },
    url: { type: String, required: true }
}, { _id: false });

const ticketSchema = new mongoose.Schema({
    title: { type: String, required: true, trim: true, minlength: 3, maxlength: 200 },
    description: { type: String, trim: true, maxlength: 5000 },
    priority: { type: String, enum: ['low','medium','high'], default: 'low' },
    status: { type: String, enum: ['open','in_progress','resolved','closed','cancelled'], default: 'open' }, // ← добавили cancelled
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    attachments: { type: [attachmentSchema], default: [] },
    cancelledAt: { type: Date, default: null },              // ← новое
    cancelledBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null } // ← новое
}, { timestamps: true });

export default mongoose.model('Ticket', ticketSchema);
