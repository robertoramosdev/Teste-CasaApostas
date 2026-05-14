import { prisma } from "../lib/prisma";
import { AppError } from "../errors/AppError";
import { hash } from "bcrypt";
import { paginate, type PaginatedResult } from "../utils/paginate";
import type { PageOptionsDTO } from "../dtos/PageOptionsDTO";
import type { CreateUserDTO, UpdateUserDTO } from "../dtos/UserDTO";
import type { User } from "../generated/prisma/client";

// Tipo auxiliar para retornar usuários sem o campo password
type UserWithoutPassword = Omit<User, 'password'>;

export class UserService {
  async create(data: CreateUserDTO): Promise<User> {
    const userExists = await prisma.user.findUnique({
      where: { email: data.email }
    });

    if (userExists) {
      throw new AppError("Este e-mail já está em uso.", 409);
    }

    const hashedPassword = await hash(data.password, 10);

    return await prisma.user.create({
      data: {
        ...data,
        password: hashedPassword
      }
    });
  }

  async findAll(options: PageOptionsDTO): Promise<PaginatedResult<UserWithoutPassword>> {
    const skip = (options.page - 1) * options.limit;

    // Executa a busca e a contagem em uma única transação
    const [users, total] = await prisma.$transaction([
      prisma.user.findMany({
        skip,
        take: options.limit,
        select: { 
          id: true, 
          name: true, 
          email: true, 
          role: true,
          createdAt: true 
        },
        orderBy: {
          createdAt: 'desc'
        }
      }),
      prisma.user.count()
    ]);

    return paginate(users, total, options);
  }

  async findById(id: string): Promise<UserWithoutPassword> {
    const user = await prisma.user.findUnique({ 
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true
      }
    });

    if (!user) {
      throw new AppError("Usuário não encontrado.", 404);
    }

    return user;
  }

  async update(id: string, data: UpdateUserDTO): Promise<User> {
    await this.findById(id);

    const updateData = { ...data };

    if (updateData.password) {
      updateData.password = await hash(updateData.password, 10);
    }

    return await prisma.user.update({ 
      where: { id }, 
      data: updateData 
    });
  }

  async delete(id: string): Promise<void> {
    await this.findById(id);

    await prisma.user.delete({ 
      where: { id } 
    });
  }
}