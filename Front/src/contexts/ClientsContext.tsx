import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { api } from "@/lib/api";
import { useAuth } from "./AuthContext";
import { toast } from "sonner";

// Importações para geração de PDF
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

// --- Tipagens de Interface ---

export type Contact = {
  id: string;
  fullName: string;
  emails: string[];
  phones: string[];
  customerId: string;
  createdAt: string;
};

export type Client = {
  id: string;
  fullName: string;
  emails: string[];
  phones: string[];
  registration: string;
  createdById: string;
  createdByName?: string;

  contacts?: Contact[]
};

// --- Tipagem para Exportação ---

export type ExportFilter = {
  type: "all" | "selected" | "period";
  clientIds?: string[]; // IDs selecionados manualmente no modal
  startDate?: string;
  endDate?: string;
};

// --- Tipagens de API ---

interface ApiResponse<T> {
  data: T[];
  meta: { total: number };
}

interface ClientRaw {
  id: string;
  fullName: string;
  emails: string[];
  phones: string[];
  registration: string;
  createdById: string;
  createdBy: { name: string };

  contacts: Contact[]
}

type CtxType = {
  clients: Client[];
  isLoading: boolean;
  addClient: (d: Omit<Client, "id" | "registration" | "createdById">) => Promise<void>;
  updateClient: (id: string, d: Partial<Client>) => Promise<void>;
  deleteClient: (id: string) => Promise<void>;
  getClient: (id: string) => Client | undefined;
  refresh: () => Promise<void>;
  // Contatos
  getContactsByClient: (customerId: string) => Promise<Contact[]>;
  addContact: (d: Omit<Contact, "id" | "createdAt">) => Promise<void>;
  updateContact: (id: string, d: Omit<Partial<Contact>, "customerId">) => Promise<void>;
  deleteContact: (id: string) => Promise<void>;
  // Exportação
  exportClients: (filter: ExportFilter) => Promise<void>;
};

const Ctx = createContext<CtxType | null>(null);

export function ClientsProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [clients, setClients] = useState<Client[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const refresh = async () => {
    if (!user) return;
    try {
      setIsLoading(true);
      const res = await api.get<ApiResponse<ClientRaw>>("/customers");

      const mapped: Client[] = res.data.data.map((c) => ({
        id: c.id,
        fullName: c.fullName,
        emails: c.emails,
        phones: c.phones,
        registration: c.registration,
        createdById: c.createdById,
        createdByName: c.createdBy?.name || "Sistema",

        contacts: c.contacts || []
      }));

      setClients(mapped);
    } catch (error: any) {
      toast.error("Erro ao sincronizar clientes.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refresh();
  }, [user]);

  // --- Operações de Cliente ---

  const addClient = async (d: Omit<Client, "id" | "registration" | "createdById">) => {
    await api.post("/customers", d);
    await refresh();
  };

  const updateClient = async (id: string, d: Partial<Client>) => {
    await api.put(`/customers/${id}`, d);
    await refresh();
  };

  const deleteClient = async (id: string) => {
    await api.delete(`/customers/${id}`);
    await refresh();
  };

  // --- Operações de Contatos ---

  const getContactsByClient = async (customerId: string): Promise<Contact[]> => {
    try {
      const res = await api.get<Contact[]>(`/customers/${customerId}/contacts`);
      return res.data;
    } catch (error) {
      return [];
    }
  };

  const addContact = async (d: Omit<Contact, "id" | "createdAt">) => {
    await api.post("/contacts", d);
    toast.success("Contato adicionado.");
  };

  const updateContact = async (id: string, d: Omit<Partial<Contact>, "customerId">) => {
    await api.put(`/contacts/${id}`, d);
    toast.success("Contato atualizado.");
  };

  const deleteContact = async (id: string) => {
    await api.delete(`/contacts/${id}`);
    toast.success("Contato removido.");
  };

  const exportClients = async (filter: ExportFilter): Promise<void> => {
    try {
      const params = new URLSearchParams();
      params.append('type', filter.type);
      if (filter.clientIds?.length) params.append('clientIds', filter.clientIds.join(','));
      if (filter.startDate) params.append('startDate', filter.startDate);
      if (filter.endDate) params.append('endDate', filter.endDate);

      const response = await api.get(`/customers/export/full-report?${params.toString()}`);
      const list = response.data;

      if (!list || list.length === 0) {
        toast.error("Nenhum dado encontrado para exportação.");
        return;
      }

      const doc = new jsPDF();
      const primaryColor: [number, number, number] = [15, 23, 42];
      const accentColor: [number, number, number] = [56, 189, 248];
      const grayText: [number, number, number] = [100, 100, 100];

      let yPos = 45;
      const marginX = 14;
      const pageWidth = doc.internal.pageSize.width;

      const drawHeader = () => {
        doc.setFontSize(22);
        doc.setTextColor(accentColor[0], accentColor[1], accentColor[2]);
        doc.setFont("helvetica", "bolditalic");
        doc.text("NEXUS", marginX, 22);

        doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
        doc.setFont("helvetica", "bold");
        doc.text("CRM", 45, 22);

        doc.setFont("helvetica", "normal");
        doc.setFontSize(10);
        doc.setTextColor(grayText[0], grayText[1], grayText[2]);
        doc.text(`RELATÓRIO CONSOLIDADO | EMISSÃO: ${new Date().toLocaleDateString("pt-BR")}`, marginX, 30);

        doc.setDrawColor(accentColor[0], accentColor[1], accentColor[2]);
        doc.setLineWidth(0.5);
        doc.line(marginX, 34, pageWidth - marginX, 34);
      };

      drawHeader();

      list.forEach((c: any) => {
        const extraContacts = c.contacts?.length || 0;
        // Altura dinâmica: base 35 + (5 por contato extra)
        const cardHeight = extraContacts > 0 ? 35 + (extraContacts * 6) : 40;

        if (yPos + cardHeight > 275) {
          doc.addPage();
          yPos = 45;
          drawHeader();
        }

        // Card Background
        doc.setFillColor(248, 250, 252);
        doc.roundedRect(marginX, yPos, pageWidth - (marginX * 2), cardHeight, 2, 2, "F");

        // Barra Lateral
        doc.setFillColor(accentColor[0], accentColor[1], accentColor[2]);
        doc.rect(marginX, yPos, 1.5, cardHeight, "F");

        // Nome Cliente
        doc.setFontSize(11);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
        doc.text(c.fullName.toUpperCase(), marginX + 5, yPos + 8);

        // Data Registro e Responsável
        doc.setFontSize(8);
        doc.setFont("helvetica", "normal");
        doc.setTextColor(grayText[0], grayText[1], grayText[2]);
        doc.text(`REGISTRO: ${new Date(c.registration).toLocaleDateString("pt-BR")}`, marginX + 5, yPos + 13);

        doc.setFont("helvetica", "bold");
        doc.text("RESPONSÁVEL:", pageWidth - 65, yPos + 8);
        doc.setFont("helvetica", "normal");
        doc.text((c.createdBy?.name || 'SISTEMA').toUpperCase(), pageWidth - 65, yPos + 13);

        // Linha divisória
        doc.setDrawColor(226, 232, 240);
        doc.line(marginX + 5, yPos + 17, pageWidth - marginX - 5, yPos + 17);

        // Título Seção Contatos
        doc.setFont("helvetica", "bold");
        doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
        doc.text("INFORMAÇÕES DE CONTATO:", marginX + 5, yPos + 23);

        doc.setFont("helvetica", "normal");
        // Contato Principal (Acessando arrays do cliente)
        const mainEmail = c.emails?.[0] || 'Sem e-mail';
        const mainPhone = c.phones?.[0] || 'Sem telefone';
        doc.text(`Principal: ${mainEmail} | ${mainPhone}`, marginX + 5, yPos + 28);

        // Listagem de Contatos Secundários
        if (c.contacts && c.contacts.length > 0) {
          c.contacts.forEach((con: any, i: number) => {
            // CORREÇÃO AQUI: Acessando con.emails[0] e con.phones[0]
            const conEmail = con.emails?.[0] || '';
            const conPhone = con.phones?.[0] || '';
            const text = `${con.fullName.toUpperCase()}: ${conEmail} ${conPhone}`;

            doc.text(text, marginX + 5, yPos + 34 + (i * 6));
          });
        } else {
          doc.setFont("helvetica", "italic");
          doc.text("Nenhum contato secundário associado.", marginX + 5, yPos + 34);
          doc.setFont("helvetica", "normal");
        }

        yPos += cardHeight + 6;
      });

      // Rodapé com paginação
      const totalPages = (doc as any).internal.getNumberOfPages();
      for (let i = 1; i <= totalPages; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(150, 150, 150);
        doc.text(`Página ${i} de ${totalPages}`, pageWidth / 2, 287, { align: 'center' });
      }

      doc.save(`relatorio_nexus_${Date.now()}.pdf`);
      toast.success("Relatório gerado!");

    } catch (error) {
      console.error("Erro:", error);
      toast.error("Falha ao gerar relatório.");
    }
  };

  return (
    <Ctx.Provider value={{
      clients,
      isLoading,
      refresh,
      getClient: (id) => clients.find(c => c.id === id),
      addClient,
      updateClient,
      deleteClient,
      getContactsByClient,
      addContact,
      updateContact,
      deleteContact,
      exportClients
    }}>
      {children}
    </Ctx.Provider>
  );
}

export const useClients = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error("useClients deve ser usado dentro de um ClientsProvider");
  return c;
};