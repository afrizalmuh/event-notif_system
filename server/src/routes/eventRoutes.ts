import { Router } from 'express';
import {
  getEvents,
  getEvent,
  createEvent,
  updateEvent,
  deleteEvent,
  createEventValidation,
  updateEventValidation,
} from '../controllers/eventController';
import { authMiddleware } from '../middleware/auth';

const router = Router();

// All event routes are protected
router.use(authMiddleware);

router.get('/', getEvents);
router.get('/:id', getEvent);
router.post('/', createEventValidation, createEvent);
router.put('/:id', updateEventValidation, updateEvent);
router.delete('/:id', deleteEvent);

export default router;
