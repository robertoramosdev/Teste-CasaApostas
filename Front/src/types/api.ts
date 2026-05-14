// O formato que o seu utils/paginate do back retorna
export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    lastPage: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
}

export interface User {
  id: string;
  name: string;
  email: string;
}

export interface Customer {
  id: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  registration: string;
}

export interface Contact {
  id: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  customerId: string;
}