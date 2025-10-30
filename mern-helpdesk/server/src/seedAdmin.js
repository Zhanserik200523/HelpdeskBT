import 'dotenv/config';
import { connectDB } from './config/db.js';
import User from './models/User.js';

await connectDB();
const email = 'admin@test.kz';
let u = await User.findOne({ email });
if (!u) u = await User.create({ name:'Admin', email, password:'Admin1234', role:'admin' });
else { u.role = 'admin'; await u.save(); }
console.log('Admin ready:', email, 'password: Admin1234');
process.exit(0);
