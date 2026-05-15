import type { Request, Response } from 'express';
import { UserService } from '../services/UserService';

const userService = new UserService();

export class UserController {
  async create(req: Request, res: Response) {
    const user = await userService.create(req.body);
    return res.status(201).json(user);
  }

  async getAll(req: Request, res: Response) {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;

    const users = await userService.findAll({ page, limit });
    return res.json(users);
  }

  async getById(req: Request, res: Response) {
    const id = req.params.id as string;
    const user = await userService.findById(id);
    return res.json(user);
  }

  async update(req: Request, res: Response) {
    const id = req.params.id as string;
    const user = await userService.update(id, req.body);
    return res.json(user);
  }

  async updatePassword(req: Request, res: Response) {
    const id = req.user.id; 
    const { currentPassword, newPassword } = req.body;
    console.log('aqui')
    await userService.updatePassword(id, currentPassword, newPassword);

    return res.status(204).send();
  }

  async delete(req: Request, res: Response) {
    const id = req.params.id as string;
    await userService.delete(id);
    return res.status(204).send();
  }
}