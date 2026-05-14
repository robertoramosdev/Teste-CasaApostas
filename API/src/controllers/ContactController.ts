import type { Request, Response } from 'express';
import { ContactService } from '../services/ContactService';

const contactService = new ContactService();

export class ContactController {
  async create(req: Request, res: Response) {
    const contact = await contactService.create(req.body);
    return res.status(201).json(contact);
  }

  async getAll(req: Request, res: Response) {
    // Garante que os parâmetros de query sejam números para a paginação
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;

    const contacts = await contactService.findAll({ page, limit });
    return res.json(contacts);
  }

  async getById(req: Request, res: Response) {
      const id = req.params.id as string;

      
    const contact = await contactService.findById(id);
    return res.json(contact);
  }

  async update(req: Request, res: Response) {
      const id = req.params.id as string;

      
    const contact = await contactService.update(id, req.body);
    return res.json(contact);
  }

  async delete(req: Request, res: Response) {
      const id = req.params.id as string;

      
    await contactService.delete(id);
    return res.status(204).send();
  }
}