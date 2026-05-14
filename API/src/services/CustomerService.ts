import { prisma } from "../lib/prisma";
import { AppError } from "../errors/AppError";
import { paginate, type PaginatedResult } from "../utils/paginate";
import type { PageOptionsDTO } from "../dtos/PageOptionsDTO";
import type { Customer, Contact } from "../generated/prisma/client";
import type { CreateCustomerDTO } from "../dtos/CustomerDTO";

export interface ExportFilters {
  type: 'all' | 'selected' | 'period';
  clientIds?: string[] | undefined; 
  startDate?: string | undefined;   
  endDate?: string | undefined;     
}

export class CustomerService {
  async create(data: CreateCustomerDTO & { createdById: string }): Promise<Customer> {
    return await prisma.customer.create({
      data: {
        fullName: data.fullName,
        emails: data.emails,
        phones: data.phones,
        registration: new Date(),
        createdById: data.createdById
      }
    });
  }

  async findAll(options: PageOptionsDTO): Promise<PaginatedResult<Customer>> {
    const skip = (options.page - 1) * options.limit;

    const [customers, total] = await prisma.$transaction([
      prisma.customer.findMany({
        skip,
        take: options.limit,
        include: {
          contacts: true,
          createdBy: { select: { name: true } }
        },
        orderBy: { registration: 'desc' }
      }),
      prisma.customer.count()
    ]);

    return paginate(customers, total, options);
  }

  async findById(id: string) {
    const customer = await prisma.customer.findUnique({
      where: { id },
      include: {
        contacts: true,
        createdBy: { select: { name: true } }
      }
    });

    if (!customer) {
      throw new AppError("Cliente não encontrado.", 404);
    }

    return customer;
  }

  async findContacts(customerId: string): Promise<Contact[]> {
    await this.findById(customerId);

    return await prisma.contact.findMany({
      where: { customerId },
      orderBy: { fullName: 'asc' }
    });
  }

  async getExportData(filters: ExportFilters) {
    const { type, clientIds, startDate, endDate } = filters;
    const whereClause: any = {};

    // Filtro por IDs específicos
    if (type === 'selected' && clientIds && clientIds.length > 0) {
      whereClause.id = { in: clientIds };
    } 
    // Filtro por Período
    else if (type === 'period' && startDate && endDate) {
      whereClause.registration = {
        gte: new Date(new Date(startDate).setHours(0, 0, 0, 0)),
        lte: new Date(new Date(endDate).setHours(23, 59, 59, 999)),
      };
    }

    // Busca Clientes + Contatos Associados para o Relatório
    return await prisma.customer.findMany({
      where: whereClause,
      include: {
        contacts: {
          orderBy: { fullName: 'asc' }
        },
        createdBy: { select: { name: true } } // Útil para mostrar quem cadastrou no PDF
      },
      orderBy: { fullName: 'asc' }
    });
  }

  async update(id: string, data: any): Promise<Customer> {
    await this.findById(id);

    return await prisma.customer.update({
      where: { id },
      data
    });
  }

  async delete(id: string): Promise<void> {
    await this.findById(id);
    await prisma.customer.delete({
      where: { id }
    });
  }
}