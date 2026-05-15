import { Router } from 'express';
import { UserController } from '../controllers/UserController';
import { resolve } from '../utils/resolve';
import { authMiddleware } from '../middlewares/authMiddleware';

const userRoutes = Router();
const userController = new UserController();

userRoutes.post('/', resolve(userController.create));

userRoutes.use(authMiddleware);

userRoutes.get('/', resolve(userController.getAll));
userRoutes.get('/:id', resolve(userController.getById));
userRoutes.put('/:id', resolve(userController.update));
userRoutes.delete('/:id', resolve(userController.delete));
userRoutes.patch('/password', authMiddleware, userController.updatePassword);

export { userRoutes };