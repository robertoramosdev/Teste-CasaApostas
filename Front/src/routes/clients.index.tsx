import { createFileRoute, Link } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import { Plus, Pencil, Trash2, Eye, Mail, Phone, Loader2, AlertTriangle, User, FileDown, Search, FileText } from "lucide-react";
import { useClients, type Client, ClientsProvider, type ExportFilter } from "@/contexts/ClientsContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "sonner";
import { MultiTagInput } from "@/components/MultiTagInput";

export const Route = createFileRoute("/clients/")({
  component: () => (
    <ClientsProvider>
      <ClientsList />
    </ClientsProvider>
  )
});

const createEmptyForm = () => ({
  fullName: "",
  emails: [] as string[],
  phones: [] as string[]
});

function ClientsList() {
  const { clients, addClient, updateClient, deleteClient, exportClients } = useClients();

  const [open, setOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [editing, setEditing] = useState<Client | null>(null);
  const [form, setForm] = useState(createEmptyForm());
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  // Estados dos Filtros de Exportação
  const [exportType, setExportType] = useState<ExportFilter["type"]>("all");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [reportSearch, setReportSearch] = useState("");
  const [dateStart, setDateStart] = useState("");
  const [dateEnd, setDateEnd] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const filtered = clients.filter((c) =>
    [c.fullName, ...c.emails].some((f) => f?.toLowerCase().includes(search.toLowerCase())),
  );

  const reportFilteredClients = clients.filter(c =>
    c.fullName.toLowerCase().includes(reportSearch.toLowerCase())
  );

  const toggleClientSelection = (id: string) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  function startNew() {
    setEditing(null);
    setForm(createEmptyForm());
    setOpen(true);
  }

  function startEdit(c: Client) {
    setEditing(c);
    setForm({ fullName: c.fullName, emails: [...c.emails], phones: [...c.phones] });
    setOpen(true);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!form.fullName) return toast.error("O nome é obrigatório");
    if (form.emails.length === 0) return toast.error("Adicione pelo menos um e-mail");

    try {
      if (editing) {
        await updateClient(editing.id, form);
        toast.success("Registo atualizado com sucesso");
      } else {
        await addClient(form);
        toast.success("Cliente cadastrado no Nexus");
      }
      setOpen(false);
    } catch (error) {
      toast.error("Erro ao salvar os dados.");
    }
  }

  async function confirmDelete() {
    if (!deleteId) return;
    try {
      await deleteClient(deleteId);
      toast.success("Registo removido");
      setDeleteId(null);
    } catch (error) {
      toast.error("Erro ao excluir");
    }
  }

  async function handleExport() {
    if (exportType === "selected" && selectedIds.length === 0) {
      return toast.error("Selecione pelo menos um cliente");
    }

    if (exportType === "period" && (!dateStart || !dateEnd)) {
      return toast.error("Defina o período completo");
    }

    const filter: ExportFilter = {
      type: exportType,
      clientIds: selectedIds,
      startDate: dateStart,
      endDate: dateEnd
    };

    // Chamada da função que gera o PDF (conforme configurado no Context)
    await exportClients(filter);

    setReportOpen(false);
    setSelectedIds([]);
    setReportSearch("");
  }

  return (
    <div className="p-8 max-w-7xl mx-auto">
      {/* HEADER */}
      <div className="flex items-end justify-between mb-8 flex-wrap gap-4">
        <div>
          <p className="text-muted-foreground text-sm uppercase tracking-widest">Nexus CRM</p>
          <h1 className="text-4xl font-bold tracking-tight">Clientes</h1>
        </div>
        <div className="flex gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por nome ou e-mail..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-80 pl-9 bg-muted/20 border-border/50 focus:border-primary/50"
            />
          </div>
          <Button
            variant="outline"
            onClick={() => setReportOpen(true)}
            className="border-primary/20 hover:bg-primary/10 gap-2 font-bold uppercase italic"
          >
            <FileText className="h-4 w-4" /> Exportar PDF
          </Button>
          <Button onClick={startNew} className="btn-glow gap-2 cursor-pointer font-bold italic">
            <Plus className="h-4 w-4" /> Novo cliente
          </Button>
        </div>
      </div>

      {/* TABELA */}
      <div className="bg-card border border-border rounded-xl overflow-hidden shadow-2xl relative min-h-[300px]">
        {loading ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-card/50 backdrop-blur-sm z-10">
            <Loader2 className="h-8 w-8 text-primary animate-spin" />
          </div>
        ) : (
          <table className="w-full">
            <thead className="text-left text-xs uppercase text-muted-foreground bg-muted/30 font-semibold">
              <tr>
                <th className="p-4">Identificação</th>
                <th className="p-4">Canais de Contacto</th>
                <th className="p-4 text-center">Data de Registo</th>
                <th className="p-4 text-center">Responsável</th>
                <th className="p-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence mode="wait">
                {filtered.length === 0 ? (
                  <motion.tr initial={{ opacity: 0 }} animate={{ opacity: 1 }} key="empty">
                    <td colSpan={5} className="p-20 text-center">
                      <User size={48} className="mx-auto mb-4 opacity-20" />
                      <h3 className="text-lg font-bold uppercase tracking-tighter opacity-30">Nenhum cliente encontrado</h3>
                    </td>
                  </motion.tr>
                ) : (
                  filtered.map((c, i) => (
                    <motion.tr key={c.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.01 }} className="border-t border-border hover:bg-muted/20 transition-colors">
                      <td className="p-4">
                        <div className="font-bold text-primary/90 italic">{c.fullName}</div>
                        <div className="text-[10px] text-muted-foreground uppercase font-mono">ID: {c.id.split("-")[0]}</div>
                      </td>
                      <td className="p-4 text-sm">
                        <div className="flex flex-col gap-1">
                          <span className="flex items-center gap-2"><Mail className="h-3 w-3 text-primary/50" /> {c.emails[0]}</span>
                          {c.phones[0] && <span className="flex items-center gap-2 text-muted-foreground text-xs"><Phone className="h-3 w-3 text-primary/50" /> {c.phones[0]}</span>}
                        </div>
                      </td>
                      <td className="p-4 text-sm text-center text-muted-foreground">{new Date(c.registration).toLocaleDateString("pt-BR")}</td>
                      <td className="p-4 text-center"><Badge variant="outline" className="uppercase text-[10px] font-bold border-primary/20">{c.createdByName}</Badge></td>
                      <td className="p-4 text-right">
                        <div className="flex gap-1 justify-end">
                          <Button size="icon" variant="ghost" asChild><Link to="/clients/$id" params={{ id: c.id }}><Eye className="h-4 w-4" /></Link></Button>
                          <Button size="icon" variant="ghost" onClick={() => startEdit(c)}><Pencil className="h-4 w-4" /></Button>
                          <Button size="icon" variant="ghost" onClick={() => setDeleteId(c.id)} className="hover:text-destructive hover:bg-destructive/10"><Trash2 className="h-4 w-4" /></Button>
                        </div>
                      </td>
                    </motion.tr>
                  ))
                )}
              </AnimatePresence>
            </tbody>
          </table>
        )}
      </div>

      {/* MODAL DE CADASTRO / EDIÇÃO */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="border-primary/20 bg-card shadow-glow">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold italic text-primary uppercase tracking-tighter">
              {editing ? "MODIFICAR CLIENTE" : "ADMISSÃO DE CLIENTE"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={save} className="space-y-5 pt-4">
            <div className="space-y-2">
              <Label className="text-xs uppercase font-bold text-muted-foreground">Nome Completo</Label>
              <Input value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="bg-muted/10 border-border/60 focus:border-primary/40" />
            </div>
            <div className="space-y-2">
              <Label className="text-xs uppercase font-bold text-muted-foreground">E-mails</Label>
              <MultiTagInput type="email" value={form.emails} onChange={(tags) => setForm({ ...form, emails: tags })} />
            </div>
            <div className="space-y-2">
              <Label className="text-xs uppercase font-bold text-muted-foreground">Telefones</Label>
              <MultiTagInput type="phone" value={form.phones} onChange={(tags) => setForm({ ...form, phones: tags })} />
            </div>
            <DialogFooter className="pt-6">
              <Button type="submit" className="w-full btn-glow font-black uppercase italic">
                {editing ? "SALVAR ALTERAÇÕES" : "CONCLUIR REGISTRO"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* MODAL DE RELATÓRIO PDF - CORRIGIDO PARA PARAR DE FALAR EM CSV */}
      <Dialog open={reportOpen} onOpenChange={setReportOpen}>
        <DialogContent className="border-primary/20 bg-card shadow-glow sm:max-w-[550px]">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold italic text-primary uppercase tracking-tighter">
              Exportar Relatório PDF
            </DialogTitle>
            <DialogDescription>
              Gere um documento profissional com os dados selecionados.
            </DialogDescription>
          </DialogHeader>

          <div className="py-4 space-y-4">
            <RadioGroup
              value={exportType}
              onValueChange={(val: ExportFilter["type"]) => setExportType(val)}
              className="grid grid-cols-1 gap-3"
            >
              {/* OPÇÃO: BASE COMPLETA */}
              <div
                className={`flex items-center space-x-3 border p-4 rounded-xl transition-all cursor-pointer ${exportType === 'all' ? 'border-primary bg-primary/5' : 'border-border/50 hover:border-primary/30'
                  }`}
                onClick={() => setExportType("all")}
              >
                <RadioGroupItem value="all" id="all" />
                <Label htmlFor="all" className="flex-1 font-bold uppercase text-xs cursor-pointer">
                  Base Completa ({clients.length})
                </Label>
              </div>

              {/* OPÇÃO: SELEÇÃO MANUAL */}
              <div className={`border p-4 rounded-xl transition-all ${exportType === 'selected' ? 'border-primary bg-primary/5' : 'border-border/50 hover:border-primary/30'
                }`}>
                <div className="flex items-center space-x-3 mb-4 cursor-pointer" onClick={() => setExportType("selected")}>
                  <RadioGroupItem value="selected" id="selected" />
                  <Label htmlFor="selected" className="flex-1 font-bold uppercase text-xs cursor-pointer">
                    Seleção Manual {selectedIds.length > 0 && <Badge className="ml-2 bg-primary">{selectedIds.length}</Badge>}
                  </Label>
                </div>

                {exportType === "selected" && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="space-y-3">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3 w-3 text-muted-foreground" />
                      <Input
                        placeholder="Filtrar clientes..."
                        value={reportSearch}
                        onChange={(e) => setReportSearch(e.target.value)}
                        className="pl-9 h-8 text-xs bg-background/50 border-primary/20"
                      />
                    </div>
                    <ScrollArea className="h-48 border rounded-lg bg-background/30 p-2 border-primary/10">
                      {reportFilteredClients.map(c => (
                        <div
                          key={c.id}
                          className="flex items-center space-x-3 p-2 hover:bg-primary/10 rounded-md cursor-pointer transition-colors"
                          onClick={() => toggleClientSelection(c.id)}
                        >
                          <Checkbox checked={selectedIds.includes(c.id)} onCheckedChange={() => toggleClientSelection(c.id)} />
                          <div className="flex flex-col">
                            <span className="text-[11px] font-bold uppercase tracking-tight">{c.fullName}</span>
                            <span className="text-[9px] text-muted-foreground">{c.emails[0]}</span>
                          </div>
                        </div>
                      ))}
                    </ScrollArea>
                  </motion.div>
                )}
              </div>

              {/* OPÇÃO: PERÍODO */}
              <div className={`border p-4 rounded-xl transition-all ${exportType === 'period' ? 'border-primary bg-primary/5' : 'border-border/50 hover:border-primary/30'
                }`}>
                <div className="flex items-center space-x-3 mb-2 cursor-pointer" onClick={() => setExportType("period")}>
                  <RadioGroupItem value="period" id="period" />
                  <Label htmlFor="period" className="flex-1 font-bold uppercase text-xs cursor-pointer">Filtrar por Período</Label>
                </div>
                {exportType === "period" && (
                  <div className="grid grid-cols-2 gap-4 pt-2">
                    <div className="space-y-1">
                      <Label className="text-[10px] uppercase text-muted-foreground font-bold">Início</Label>
                      <Input type="date" value={dateStart} onChange={(e) => setDateStart(e.target.value)} className="h-8 text-xs border-primary/20" />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[10px] uppercase text-muted-foreground font-bold">Fim</Label>
                      <Input type="date" value={dateEnd} onChange={(e) => setDateEnd(e.target.value)} className="h-8 text-xs border-primary/20" />
                    </div>
                  </div>
                )}
              </div>
            </RadioGroup>
          </div>

          <DialogFooter className="gap-2">
            <Button variant="ghost" onClick={() => setReportOpen(false)} className="uppercase font-bold text-xs">
              Cancelar
            </Button>
            {/* O BOTÃO AGORA CHAMA A FUNÇÃO CORRETA E MOSTRA O TEXTO CERTO */}
            <Button
              onClick={handleExport}
              className="btn-glow font-black uppercase italic gap-2 px-8 min-w-[160px]"
            >
              <FileDown size={18} /> GERAR PDF
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* MODAL DE DELEÇÃO */}
      <Dialog open={!!deleteId} onOpenChange={(val) => !val && setDeleteId(null)}>
        <DialogContent className="max-w-[400px] border-destructive/20 bg-card">
          <DialogHeader className="flex flex-col items-center text-center">
            <div className="bg-destructive/10 p-3 rounded-full mb-2"><AlertTriangle className="h-6 w-6 text-destructive" /></div>
            <DialogTitle className="text-xl font-bold uppercase tracking-tight">Confirmar Exclusão</DialogTitle>
            <DialogDescription className="text-sm">Esta ação é irreversível no Nexus CRM.</DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex gap-2 sm:justify-center mt-4">
            <Button variant="ghost" onClick={() => setDeleteId(null)} className="flex-1 font-bold uppercase">Voltar</Button>
            <Button variant="destructive" onClick={confirmDelete} className="flex-1 font-bold shadow-lg uppercase">Remover</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}