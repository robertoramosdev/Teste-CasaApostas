import { createFileRoute, useParams } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import { Plus, Pencil, Trash2, Mail, Phone, UserCircle, User, AlertTriangle, Loader2 } from "lucide-react";
import { useClients, type Contact, ClientsProvider } from "@/contexts/ClientsContext";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { BackButton } from "@/components/BackButton";
import { MultiTagInput } from "@/components/MultiTagInput";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

export const Route = createFileRoute("/clients/$id")({
  component: () => (
    <ClientsProvider>
      <ClientDetail />
    </ClientsProvider>
  )
});

const createEmptyContactForm = () => ({
  fullName: "",
  emails: [] as string[],
  phones: [] as string[]
});

function ClientDetail() {
  const { id } = useParams({ from: "/clients/$id" });
  const { getClient, getContactsByClient, addContact, updateContact, deleteContact } = useClients();

  const [client, setClient] = useState<any>(null);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loadingContacts, setLoadingContacts] = useState(true);

  const [open, setOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [editing, setEditing] = useState<Contact | null>(null);
  const [form, setForm] = useState(createEmptyContactForm());

  const loadData = async () => {
    const c = getClient(id);
    if (c) {
      setClient(c);
      setLoadingContacts(true); // Inicia o loading
      const data = await getContactsByClient(id);
      setContacts(data);
      setLoadingContacts(false); // Finaliza o loading
    }
  };

  useEffect(() => { loadData(); }, [id, getClient]);

  if (!client && !loadingContacts) return <div className="p-8 text-center"><BackButton to="/clients" /><h2 className="mt-10 font-bold">Registro não localizado</h2></div>;
  if (!client) return null;

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!form.fullName) return toast.error("O nome é obrigatório");
    try {
      if (editing) {
        await updateContact(editing.id, { ...form });
        toast.success("Contato atualizado");
      } else {
        await addContact({ ...form, customerId: client.id });
        toast.success("Novo contato cadastrado");
      }
      setOpen(false);
      loadData();
    } catch (err) {
      toast.error("Erro ao salvar");
    }
  }

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <BackButton to="/clients" />

      {/* HEADER DO CLIENTE */}
      <div className="bg-card border border-border rounded-2xl p-8 mt-6 border-purple-500 relative overflow-hidden">
        <div className="absolute -top-10 -right-10 opacity-5">
          <UserCircle size={240} />
        </div>
        <div className="relative z-10">
          <div className="flex items-start justify-between flex-wrap gap-4">
            <div>
              <p className="text-xs font-bold text-primary uppercase tracking-widest mb-1">Dossiê do Cliente</p>
              <h1 className="text-5xl font-black tracking-tighter text-glow">{client.fullName}</h1>
              <div className="flex flex-wrap gap-8 mt-8">
                <div className="space-y-1">
                  <span className="text-[10px] text-muted-foreground uppercase font-black">E-mails</span>
                  {client.emails.map((m: string) => (
                    <p key={m} className="text-sm font-medium flex items-center gap-2 italic">
                      <Mail className="h-3 w-3 text-primary" /> {m}
                    </p>
                  ))}
                </div>
                <div className="space-y-1 border-l border-border/50 pl-8">
                  <span className="text-[10px] text-muted-foreground uppercase font-black">Telefones</span>
                  {client.phones.map((p: string) => (
                    <p key={p} className="text-sm font-medium flex items-center gap-2">
                      <Phone className="h-3 w-3 text-primary" /> {p}
                    </p>
                  ))}
                </div>
              </div>
            </div>
            <div className="text-right">
              <Badge className="bg-primary/10 text-primary border-primary/20 px-4 py-1 font-bold uppercase italic">
                Desde {new Date(client.registration).toLocaleDateString("pt-BR")}
              </Badge>
            </div>
          </div>
        </div>
      </div>

      {/* TÍTULO E BOTÃO NOVO */}
      <div className="mt-12 flex items-center justify-between border-b border-border/30 pb-5">
        <h2 className="text-2xl font-bold flex items-center gap-2 uppercase tracking-tight">
          <User className="text-primary h-6 w-6" /> Contatos Vinculados
        </h2>
        <Button onClick={() => { setEditing(null); setForm(createEmptyContactForm()); setOpen(true); }} className="btn-glow gap-2 font-bold uppercase text-xs italic">
          <Plus className="h-4 w-4" /> Novo Contato
        </Button>
      </div>

      {/* ÁREA DOS CONTATOS COM LOADING E FADE-IN */}
      <div className="mt-8">
        {loadingContacts ? (
          <div className="py-20 flex flex-col items-center justify-center space-y-4">
            <Loader2 className="h-8 w-8 text-primary animate-spin" />
            <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground animate-pulse">Sincronizando base de dados...</p>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            <AnimatePresence mode="wait">
              {contacts.length === 0 ? (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="col-span-full py-20 flex flex-col items-center justify-center bg-muted/5 border-2 border-dashed border-border/40 rounded-3xl"
                >
                  <User className="h-10 w-10 text-muted-foreground/20 mb-4" />
                  <h3 className="text-lg font-bold text-muted-foreground">Nenhum contato registrado</h3>
                  <p className="text-sm text-muted-foreground/60">Vincule pessoas a este dossiê clicando em "Novo Contato".</p>
                </motion.div>
              ) : (
                contacts.map((c) => (
                  <motion.div
                    key={c.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.3 }}
                    className="bg-card border border-border/60 rounded-2xl p-6 group hover:border-primary/40 transition-all shadow-sm"
                  >
                    <div className="flex items-start justify-between">
                      <div className="max-w-[70%]">
                        <h3 className="font-bold text-lg truncate group-hover:text-primary transition-colors">{c.fullName}</h3>
                        <Badge variant="secondary" className="text-[9px] uppercase tracking-tighter">Contato Secundário</Badge>
                      </div>
                      <div className="flex gap-1">
                        <Button size="icon" variant="ghost" onClick={() => { setEditing(c); setForm({ fullName: c.fullName, emails: [...c.emails], phones: [...c.phones] }); setOpen(true); }} className="h-8 w-8 hover:bg-primary/10"><Pencil size={14} /></Button>
                        <Button size="icon" variant="ghost" onClick={() => setDeleteId(c.id)} className="h-8 w-8 hover:text-destructive hover:bg-destructive/10"><Trash2 size={14} /></Button>
                      </div>
                    </div>
                    <div className="mt-6 space-y-2 pt-4 border-t border-border/30 text-xs text-muted-foreground">
                      {c.emails.map(m => <div key={m} className="flex items-center gap-2 truncate italic"><Mail size={12} className="text-primary/40" /> {m}</div>)}
                      {c.phones.map(p => <div key={p} className="flex items-center gap-2"><Phone size={12} className="text-primary/40" /> {p}</div>)}
                    </div>
                  </motion.div>
                ))
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </div>

      {/* MODAL CADASTRO/EDIÇÃO */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="bg-card border-primary/20 shadow-glow">
          <DialogHeader>
            <DialogTitle className="text-2xl font-black italic text-primary uppercase">{editing ? "Editar Contato" : "Novo Contato"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={save} className="space-y-5 pt-4">
            <div className="space-y-2">
              <Label className="text-xs font-bold uppercase text-muted-foreground">Nome Completo</Label>
              <Input value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} placeholder="Nome do contato" className="bg-muted/10" />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-bold uppercase text-muted-foreground">E-mails</Label>
              <MultiTagInput type="email" placeholder="exemplo@email.com" value={form.emails} onChange={(tags) => setForm({ ...form, emails: tags })} />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-bold uppercase text-muted-foreground">Telefones</Label>
              <MultiTagInput type="phone" placeholder="(00) 00000-0000" value={form.phones} onChange={(tags) => setForm({ ...form, phones: tags })} />
            </div>
            <DialogFooter className="pt-4">
              <Button type="submit" className="w-full btn-glow font-bold uppercase italic tracking-tighter">
                {editing ? "Salvar Alterações" : "Confirmar Cadastro"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* MODAL CONFIRMAÇÃO DELEÇÃO */}
      <Dialog open={!!deleteId} onOpenChange={(val) => !val && setDeleteId(null)}>
        <DialogContent className="max-w-[400px] border-destructive/20 bg-card">
          <DialogHeader className="flex flex-col items-center text-center">
            <div className="bg-destructive/10 p-3 rounded-full mb-2"><AlertTriangle className="h-6 w-6 text-destructive" /></div>
            <DialogTitle className="text-xl font-bold uppercase tracking-tight">Confirmar Exclusão</DialogTitle>
            <DialogDescription className="text-sm">Esta ação removerá o contato permanentemente. Deseja continuar?</DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex gap-2 sm:justify-center mt-4">
            <Button variant="ghost" onClick={() => setDeleteId(null)} className="flex-1 font-bold">CANCELAR</Button>
            <Button variant="destructive" onClick={async () => { try { await deleteContact(deleteId!); toast.success("Contato removido"); setDeleteId(null); loadData(); } catch { toast.error("Erro ao excluir"); } }} className="flex-1 font-bold shadow-lg shadow-destructive/20 uppercase tracking-tighter">Excluir Agora</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}