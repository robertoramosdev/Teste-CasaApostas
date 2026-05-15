import { prisma } from "../lib/prisma";
import { AppError } from "../errors/AppError";
import { compare, hash } from "bcrypt";
import { paginate, type PaginatedResult } from "../utils/paginate";
import type { PageOptionsDTO } from "../dtos/PageOptionsDTO";
import type { CreateUserDTO, UpdateUserDTO } from "../dtos/UserDTO";
import type { User } from "../generated/prisma/client";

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
          createdAt: true,
          avatar: true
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
        createdAt: true,
        avatar: true
      }
    });

    if (!user) {
      throw new AppError("Usuário não encontrado.", 404);
    }

    return user;
  }

  async update(id: string, data: UpdateUserDTO): Promise<User> {
    await this.findById(id);

    const { name, email, role } = data;

    const updateData: any = {};

    if (name) updateData.name = name;
    if (email) updateData.email = email;
    if (role) updateData.role = role;

    try {
      return await prisma.user.update({
        where: { id },
        data: updateData
      });
    } catch (error) {
      console.error("Erro Prisma Update:", error);
      throw error;
    }
  }
  async delete(id: string): Promise<void> {
    await this.findById(id);

    await prisma.user.delete({
      where: { id }
    });
  }

  async updatePassword(id: string, currentPassword: string, newPassword: string): Promise<void> {
    const user = await prisma.user.findUnique({
      where: { id }
    });

    if (!user) {
      throw new AppError("Usuário não encontrado.", 404);
    }

    // 2. Verifica se a senha atual está correta
    const passwordMatch = await compare(currentPassword, user.password);

    if (!passwordMatch) {
      throw new AppError("A senha atual está incorreta.", 401);
    }

    // 3. Verifica se a nova senha não é igual a antiga (opcional, mas recomendado)
    const isSamePassword = await compare(newPassword, user.password);
    if (isSamePassword) {
      throw new AppError("A nova senha não pode ser igual à anterior.", 400);
    }

    // 4. Gera o hash da nova senha
    const hashedNewPassword = await hash(newPassword, 10);

    // 5. Atualiza no banco
    await prisma.user.update({
      where: { id },
      data: {
        password: hashedNewPassword
      }
    });
  }

}