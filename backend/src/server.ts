import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import { config } from './config/env';
import { connectDatabase } from './config/database';
import { seedRolesIfEmpty } from './config/seedRoles';
import { errorHandler, notFound } from './middleware/errorHandler';

// Import routes
import authRoutes from './routes/auth';
import resumeRoutes from './routes/resumes';
import analysisRoutes from './routes/analyses';
import roleRoutes from './routes/roles';

const app = express();

// Middleware
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'backend' });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/resumes', resumeRoutes);
app.use('/api/analyses', analysisRoutes);
app.use('/api/roles', roleRoutes);

// 404 handler
app.use(notFound);

// Error handler (must be last)
app.use(errorHandler);

// Start server
const startServer = async (): Promise<void> => {
  try {
    await connectDatabase();
    await seedRolesIfEmpty(); // Seed roles if database is empty
    const server = app.listen(config.port, () => {
      console.log(`🚀 Backend server running on port ${config.port}`);
      console.log(`📝 Environment: ${config.nodeEnv}`);
    });
    server.setTimeout(360000); // 6 mins timeout to prevent breaking on slow AI tasks
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

export default app;



