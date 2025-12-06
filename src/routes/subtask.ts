import { Router } from 'express';
import { SubtaskController } from '../controller/SubtaskController';
import { authenticate } from '../middleware/auth';

const router = Router();
const subtaskController = new SubtaskController();

// Apply authentication middleware to all routes
router.use(authenticate);

/**
 * @swagger
 * /tasks/{taskId}/subtasks:
 *   post:
 *     summary: Create a new subtask
 *     tags: [Subtasks]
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
 *               - title
 *             properties:
 *               title:
 *                 type: string
 *               position:
 *                 type: integer
 *     responses:
 *       201:
 *         description: Subtask created successfully
 */
router.post('/tasks/:taskId/subtasks', subtaskController.create);

/**
 * @swagger
 * /tasks/{taskId}/subtasks:
 *   get:
 *     summary: Get all subtasks for a task
 *     tags: [Subtasks]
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
 *         description: Subtasks retrieved successfully
 */
router.get('/tasks/:taskId/subtasks', subtaskController.getAll);

/**
 * @swagger
 * /subtasks/{id}:
 *   put:
 *     summary: Update a subtask
 *     tags: [Subtasks]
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
 *               title:
 *                 type: string
 *               isCompleted:
 *                 type: boolean
 *               position:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Subtask updated successfully
 */
router.put('/:id', subtaskController.update);

/**
 * @swagger
 * /subtasks/{id}:
 *   delete:
 *     summary: Delete a subtask
 *     tags: [Subtasks]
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
 *         description: Subtask deleted successfully
 */
router.delete('/:id', subtaskController.delete);

/**
 * @swagger
 * /subtasks/{id}/complete:
 *   patch:
 *     summary: Mark subtask as complete
 *     tags: [Subtasks]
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
 *         description: Subtask marked as complete
 */
router.patch('/:id/complete', subtaskController.markComplete);

export default router;