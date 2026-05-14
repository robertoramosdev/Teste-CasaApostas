import { prisma } from "../lib/prisma";
import { AppError } from "../errors/AppError";
import { paginate, type PaginatedResult } from "../utils/paginate";
import type { PageOptionsDTO } from "../dtos/PageOptionsDTO";
import type { Contact } from "../generated/prisma/client";
import type { CreateContactDTO, UpdateContactDTO } from "../dtos/ContactDTO";

export class ContactService {
  async create(data: CreateContactDTO): Promise<Contact> {
    const customerExists = await prisma.customer.findUnique({
      where: { id: data.customerId }
    });

    if (!customerExists) {
      throw new AppError("O cliente informado não existe.", 404);
    }

    return await prisma.contact.create({
      data: {
        fullName: data.fullName,
        emails: data.emails,
        phones: data.phones,
        customerId: data.customerId
      }
    });
  }

  async findAll(options: PageOptionsDTO = { page: 1, limit: 10 }): Promise<PaginatedResult<Contact>> {
    const skip = (options.page - 1) * options.limit;

    const [contacts, total] = await prisma.$transaction([
      prisma.contact.findMany({
        skip,
        take: options.limit,
        include: {
          customer: {
            select: { fullName: true }
          }
        },
        orderBy: { createdAt: 'desc' }
      }),
      prisma.contact.count()
    ]);

    return paginate(contacts, total, options);
  }

  async findById(id: string): Promise<Contact> {
    const contact = await prisma.contact.findUnique({
      where: { id },
      include: {
        customer: { select: { fullName: true } }
      }
    });

    if (!contact) {
      throw new AppError("Contato não encontrado.", 404);
    }

    return contact;
  }

  async update(id: string, data: UpdateContactDTO): Promise<Contact> {
    await this.findById(id);

    return await prisma.contact.update({
      where: { id },
      data
    });
  }

  async delete(id: string): Promise<void> {
    await this.findById(id);

    await prisma.contact.delete({
      where: { id }
    });
  }
}