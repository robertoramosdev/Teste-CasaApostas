import type { Request, Response } from 'express';
import { CustomerService, type ExportFilters } from '../services/CustomerService';

const customerService = new CustomerService();

export class CustomerController {
  async create(req: Request, res: Response) {
    const customer = await customerService.create({
      ...req.body,
      createdById: req.user.id
    });
    return res.status(201).json(customer);
  }

  async getAll(req: Request, res: Response) {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;

    const customers = await customerService.findAll({ page, limit });
    return res.json(customers);
  }

  async getContacts(req: Request, res: Response) {
    const id = req.params.id as string;
    const contacts = await customerService.findContacts(id);
    return res.json(contacts);
  }

  async getExportData(req: Request, res: Response) {
    try {
      const { type, clientIds, startDate, endDate } = req.query;

      // Tratamento para garantir que clientIds seja um array, mesmo vindo como string da URL
      let idsArray: string[] | undefined = undefined;
      if (typeof clientIds === 'string' && clientIds.length > 0) {
        idsArray = clientIds.split(',');
      } else if (Array.isArray(clientIds)) {
        idsArray = clientIds as string[];
      }

      const filters: ExportFilters = {
        type: (type as ExportFilters['type']) || 'all',
        clientIds: idsArray,
        startDate: startDate as string,
        endDate: endDate as string
      };

      const data = await customerService.getExportData(filters);

      return res.json(data);
    } catch (error: any) {
      console.error("Erro Export Controller:", error);
      return res.status(500).json({ error: 'Erro ao buscar dados para exportação' });
    }
  }

  async getById(req: Request, res: Response) {
    const id = req.params.id as string;
    const customer = await customerService.findById(id);
    return res.json(customer);
  }

  async update(req: Request, res: Response) {
    const id = req.params.id as string;
    const customer = await customerService.update(id, req.body);
    return res.json(customer);
  }

  async delete(req: Request, res: Response) {
    const id = req.params.id as string;
    await customerService.delete(id);
    return res.status(204).send();
  }
}