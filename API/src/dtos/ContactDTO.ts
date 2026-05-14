export interface CreateContactDTO {
  fullName: string;
  emails: string[];
  phones: string[];
  customerId: string;
}

export interface UpdateContactDTO {
  fullName?: string;
  emails?: string[];
  phones?: string[];
}