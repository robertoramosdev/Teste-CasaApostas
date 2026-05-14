import { Router } from 'express';
import { CustomerController } from '../controllers/CustomerController';
import { resolve } from '../utils/resolve';
import { authMiddleware } from '../middlewares/authMiddleware';

const customerRoutes = Router();
const customerController = new CustomerController();

customerRoutes.use(authMiddleware);

customerRoutes.post('/', resolve(customerController.create));
customerRoutes.get('/', resolve(customerController.getAll));
customerRoutes.get('/:id/contacts', resolve(customerController.getContacts));
customerRoutes.get(
    '/export/full-report',
    resolve(customerController.getExportData)
);
customerRoutes.get('/:id', resolve(customerController.getById));
customerRoutes.put('/:id', resolve(customerController.update));
customerRoutes.delete('/:id', resolve(customerController.delete));

export { customerRoutes };