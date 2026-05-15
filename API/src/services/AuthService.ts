import { compare } from 'bcrypt';
import jwt from 'jsonwebtoken';
import { prisma } from '../lib/prisma';
import { AppError } from '../errors/AppError';
import type { LoginDTO, AuthResponseDTO } from '../dtos/AuthDTO';

export class AuthService {
  async authenticate({ email, password }: LoginDTO): Promise<AuthResponseDTO> {
    const user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
      throw new AppError('E-mail ou senha incorretos', 401);
    }

    const passwordMatch = await compare(password, user.password);

    if (!passwordMatch) {
      throw new AppError('E-mail ou senha incorretos', 401);
    }

    const secret = process.env.JWT_SECRET || 'secret_chave_privada';
    
    const token = jwt.sign({}, secret, {
      subject: user.id,
      expiresIn: '1d',
    });

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        role: user.role        
      },
      token
    };
  }
}