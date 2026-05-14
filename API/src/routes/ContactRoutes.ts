import { Router } from 'express';
import { ContactController } from '../controllers/ContactController';
import { resolve } from '../utils/resolve';
import { authMiddleware } from '../middlewares/authMiddleware';

const contactRoutes = Router();
const contactController = new ContactController();

contactRoutes.use(authMiddleware);

contactRoutes.post('/', resolve(contactController.create));
contactRoutes.get('/', resolve(contactController.getAll));
contactRoutes.get('/:id', resolve(contactController.getById));
contactRoutes.put('/:id', resolve(contactController.update));
contactRoutes.delete('/:id', resolve(contactController.delete));

export { contactRoutes };