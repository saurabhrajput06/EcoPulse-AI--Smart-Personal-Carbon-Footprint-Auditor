import express from 'express';
import cors from 'cors';
import authRoutes from './routes/authroutes.js';
import auditRoutes from './routes/auditroutes.js';

const app = express();

app.use(cors());
app.use(express.json());

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/audit', auditRoutes);

app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

export default app;
