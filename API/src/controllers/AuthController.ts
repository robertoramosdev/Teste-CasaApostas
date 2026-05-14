import type { Request, Response } from 'express';
import { AuthService } from '../services/AuthService';
import type { LoginDTO } from '../dtos/AuthDTO';

const authService = new AuthService();

export class AuthController {
  async login(req: Request, res: Response) {
    const data: LoginDTO = req.body;
    
    const result = await authService.authenticate(data);
    
    return res.json(result);
  }
}