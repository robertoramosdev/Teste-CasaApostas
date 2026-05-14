import { Router } from 'express';
import { userRoutes } from './UserRoutes';
import { customerRoutes } from './CostomerRoutes';
import { contactRoutes } from './ContactRoutes';
import { authRoutes } from './AuthRoutes';


const routes = Router();

routes.use('/auth', authRoutes);
routes.use('/users', userRoutes);
routes.use('/customers', customerRoutes);
routes.use('/contacts', contactRoutes);

export { routes };