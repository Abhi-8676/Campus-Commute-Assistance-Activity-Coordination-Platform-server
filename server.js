import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import travelRoutes from './routes/travel.routes.js';
import connectDB from './config/db.js';
import itemRequestRoutes from './routes/itemRequest.routes.js';
import carpoolRoutes from './routes/carpool.routes.js';
import groupOrderRoutes from './routes/groupOrder.routes.js';
import emergencyRoutes from './routes/emergency.routes.js';
import adminRoutes from './routes/admin.routes.js';
import notificationRoutes from './routes/notification.routes.js';
import urgentRequestRoutes from './routes/urgentRequest.routes.js';
import userRoutes from './routes/user.routes.js';
import './models/user.model.js'; // Ensure the User model is registered with Mongoose

const app = express();
dotenv.config();

const PORT = process.env.PORT || 5000;

// Connect to Database
connectDB();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api', travelRoutes);
app.use('/api', itemRequestRoutes);
app.use('/api', carpoolRoutes);
app.use('/api', groupOrderRoutes);
app.use('/api/emergency', emergencyRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api', notificationRoutes);
app.use('/api', urgentRequestRoutes);
app.use('/api/users', userRoutes);

app.get('/', (req, res) => {
  res.send('Campus Commute Assistance API is running.');
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});