export interface CreateCustomerDTO {
  fullName: string;
  emails: string[];
  phones: string[];
}

export interface UpdateCustomerDTO {
  fullName?: string;
  emails?: string[];
  phones?: string[];
}