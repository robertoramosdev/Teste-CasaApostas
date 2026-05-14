import { Router } from 'express';
import { AuthController } from '../controllers/AuthController';
import { resolve } from '../utils/resolve';

const authRoutes = Router();
const authController = new AuthController();

authRoutes.post('/login', resolve(authController.login));

export { authRoutes };