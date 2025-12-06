import 'reflect-metadata';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import * as dotenv from 'dotenv';
import { AppDataSource } from './config/database';
import { setupSwagger } from './swagger/swagger';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Security middleware
app.use(helmet());
app.use(cors({
    origin: '*',  // Allow all origins for testing
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

// Rate limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // Limit each IP to 100 requests per windowMs
});
app.use('/api/', limiter);

// Setup Swagger
setupSwagger(app);

// Import routes
import authRoutes from './routes/auth';
import categoryRoutes from './routes/category';
import taskRoutes from './routes/task';
import subtaskRoutes from './routes/subtask';
import recurrenceRoutes from './routes/recurrence';
import attachmentRoutes from './routes/attachment';

// Root route
app.get('/', (req, res) => {
    res.json({
        message: 'Todo Application API',
        version: '1.0.0',
        environment: process.env.NODE_ENV || 'development',
        endpoints: {
            auth: {
                register: 'POST /api/v1/auth/register',
                login: 'POST /api/v1/auth/login',
                profile: 'GET /api/v1/auth/profile'
            },
            categories: {
                list: 'GET /api/v1/categories',
                create: 'POST /api/v1/categories',
                detail: 'GET /api/v1/categories/:id',
                update: 'PUT /api/v1/categories/:id',
                delete: 'DELETE /api/v1/categories/:id'
            },
            tasks: {
                list: 'GET /api/v1/tasks',
                create: 'POST /api/v1/tasks',
                detail: 'GET /api/v1/tasks/:id',
                update: 'PUT /api/v1/tasks/:id',
                delete: 'DELETE /api/v1/tasks/:id',
                complete: 'PATCH /api/v1/tasks/:id/complete',
                archive: 'PATCH /api/v1/tasks/:id/archive'
            },
            subtasks: {
                create: 'POST /api/v1/tasks/:taskId/subtasks',
                list: 'GET /api/v1/tasks/:taskId/subtasks',
                update: 'PUT /api/v1/subtasks/:id',
                delete: 'DELETE /api/v1/subtasks/:id',
                complete: 'PATCH /api/v1/subtasks/:id/complete'
            },
            recurrence: {
                create: 'POST /api/v1/tasks/:taskId/recurrence',
                list: 'GET /api/v1/tasks/:taskId/recurrence',
                update: 'PUT /api/v1/recurrence/:id',
                delete: 'DELETE /api/v1/recurrence/:id'
            },
            attachments: {
                upload: 'POST /api/v1/tasks/:taskId/attachments',
                list: 'GET /api/v1/tasks/:taskId/attachments',
                delete: 'DELETE /api/v1/attachments/:id',
                download: 'GET /api/v1/attachments/:id/download'
            },
            system: {
                health: 'GET /health',
                docs: 'GET /api-docs'
            }
        },
        status: 'running'
    });
});

// Health check endpoint
app.get('/health', (req, res) => {
    res.status(200).json({
        status: 'OK',
        timestamp: new Date().toISOString(),
        service: 'Todo Application API',
        database: 'Connected',
        version: '1.0.0'
    });
});

// API Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/categories', categoryRoutes);
app.use('/api/v1/tasks', taskRoutes);
app.use('/api/v1', subtaskRoutes);
app.use('/api/v1', recurrenceRoutes);
app.use('/api/v1', attachmentRoutes);

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Route not found',
        requestedUrl: req.originalUrl,
        availableEndpoints: [
            'GET /',
            'GET /health',
            'POST /api/v1/auth/register',
            'POST /api/v1/auth/login',
            'GET /api/v1/auth/profile',
            'GET /api/v1/categories',
            'POST /api/v1/categories',
            'GET /api/v1/tasks',
            'POST /api/v1/tasks',
            'GET /api-docs'
        ]
    });
});

// Error handling middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error('Server error:', err.stack);
    res.status(500).json({
        success: false,
        message: 'Internal server error'
    });
});

// Initialize database and start server
const startServer = async () => {
    try {
        await AppDataSource.initialize();
        console.log('✅ Database connected successfully');
        
        app.listen(PORT, () => {
            console.log(`🚀 Server is running on http://localhost:${PORT}`);
            console.log(`📚 API Documentation available at http://localhost:${PORT}/api-docs`);
            console.log(`\n📋 Available Endpoints:`);
            console.log(`\n🔐 Authentication:`);
            console.log(`   POST http://localhost:${PORT}/api/v1/auth/register`);
            console.log(`   POST http://localhost:${PORT}/api/v1/auth/login`);
            console.log(`   GET  http://localhost:${PORT}/api/v1/auth/profile`);
            console.log(`\n📁 Categories:`);
            console.log(`   GET  http://localhost:${PORT}/api/v1/categories`);
            console.log(`   POST http://localhost:${PORT}/api/v1/categories`);
            console.log(`   GET  http://localhost:${PORT}/api/v1/categories/:id`);
            console.log(`   PUT  http://localhost:${PORT}/api/v1/categories/:id`);
            console.log(`   DELETE http://localhost:${PORT}/api/v1/categories/:id`);
            console.log(`\n✅ Tasks:`);
            console.log(`   GET  http://localhost:${PORT}/api/v1/tasks`);
            console.log(`   POST http://localhost:${PORT}/api/v1/tasks`);
            console.log(`   GET  http://localhost:${PORT}/api/v1/tasks/:id`);
            console.log(`   PUT  http://localhost:${PORT}/api/v1/tasks/:id`);
            console.log(`   DELETE http://localhost:${PORT}/api/v1/tasks/:id`);
            console.log(`   PATCH http://localhost:${PORT}/api/v1/tasks/:id/complete`);
            console.log(`   PATCH http://localhost:${PORT}/api/v1/tasks/:id/archive`);
            console.log(`\n📝 Subtasks:`);
            console.log(`   POST http://localhost:${PORT}/api/v1/tasks/:taskId/subtasks`);
            console.log(`   GET  http://localhost:${PORT}/api/v1/tasks/:taskId/subtasks`);
            console.log(`   PUT  http://localhost:${PORT}/api/v1/subtasks/:id`);
            console.log(`   DELETE http://localhost:${PORT}/api/v1/subtasks/:id`);
            console.log(`   PATCH http://localhost:${PORT}/api/v1/subtasks/:id/complete`);
            console.log(`\n🔄 Recurrence:`);
            console.log(`   POST http://localhost:${PORT}/api/v1/tasks/:taskId/recurrence`);
            console.log(`   GET  http://localhost:${PORT}/api/v1/tasks/:taskId/recurrence`);
            console.log(`   PUT  http://localhost:${PORT}/api/v1/recurrence/:id`);
            console.log(`   DELETE http://localhost:${PORT}/api/v1/recurrence/:id`);
            console.log(`\n📎 Attachments:`);
            console.log(`   POST http://localhost:${PORT}/api/v1/tasks/:taskId/attachments`);
            console.log(`   GET  http://localhost:${PORT}/api/v1/tasks/:taskId/attachments`);
            console.log(`   DELETE http://localhost:${PORT}/api/v1/attachments/:id`);
            console.log(`   GET  http://localhost:${PORT}/api/v1/attachments/:id/download`);
            console.log(`\n📊 System:`);
            console.log(`   GET  http://localhost:${PORT}/health`);
            console.log(`   GET  http://localhost:${PORT}/api-docs`);
        });
    } catch (error) {
        console.error('❌ Error during server startup:', error);
        process.exit(1);
    }
};

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
    console.error('Uncaught Exception:', error);
});

process.on('unhandledRejection', (reason, promise) => {
    console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

startServer();

export default app;