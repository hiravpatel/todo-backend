import { Router } from 'express';
import { RecurrenceController } from '../controller/RecurrenceController';
import { authenticate } from '../middleware/auth';

const router = Router();
const recurrenceController = new RecurrenceController();

// Apply authentication middleware to all routes
router.use(authenticate);

/**
 * @swagger
 * /tasks/{taskId}/recurrence:
 *   post:
 *     summary: Create a new recurrence for a task
 *     tags: [Recurrence]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: taskId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - pattern
 *             properties:
 *               pattern:
 *                 type: string
 *                 enum: [daily, weekly, monthly, yearly, custom]
 *               interval:
 *                 type: integer
 *               daysOfWeek:
 *                 type: array
 *                 items:
 *                   type: string
 *                   enum: [sunday, monday, tuesday, wednesday, thursday, friday, saturday]
 *               dayOfMonth:
 *                 type: integer
 *               startDate:
 *                 type: string
 *                 format: date
 *               endDate:
 *                 type: string
 *                 format: date
 *               occurrences:
 *                 type: integer
 *     responses:
 *       201:
 *         description: Recurrence created successfully
 */
router.post('/tasks/:taskId/recurrence', recurrenceController.create);

/**
 * @swagger
 * /tasks/{taskId}/recurrence:
 *   get:
 *     summary: Get all recurrences for a task
 *     tags: [Recurrence]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: taskId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Recurrences retrieved successfully
 */
router.get('/tasks/:taskId/recurrence', recurrenceController.getAll);

/**
 * @swagger
 * /recurrence/{id}:
 *   put:
 *     summary: Update a recurrence
 *     tags: [Recurrence]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               pattern:
 *                 type: string
 *                 enum: [daily, weekly, monthly, yearly, custom]
 *               interval:
 *                 type: integer
 *               daysOfWeek:
 *                 type: array
 *                 items:
 *                   type: string
 *                   enum: [sunday, monday, tuesday, wednesday, thursday, friday, saturday]
 *               dayOfMonth:
 *                 type: integer
 *               startDate:
 *                 type: string
 *                 format: date
 *               endDate:
 *                 type: string
 *                 format: date
 *               occurrences:
 *                 type: integer
 *               isActive:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Recurrence updated successfully
 */
router.put('/:id', recurrenceController.update);

/**
 * @swagger
 * /recurrence/{id}:
 *   delete:
 *     summary: Delete a recurrence
 *     tags: [Recurrence]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Recurrence deleted successfully
 */
router.delete('/:id', recurrenceController.delete);

export default router;