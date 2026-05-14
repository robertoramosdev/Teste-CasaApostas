import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Users, UserPlus, ArrowRight, Loader2, LayoutGrid, UserCheck } from "lucide-react";
import { useClients, ClientsProvider } from "@/contexts/ClientsContext";
import { useAuth } from "@/contexts/AuthContext";
import { Typewriter } from "@/components/Typewriter";

export const Route = createFileRoute("/dashboard")({
  component: () => (
    <ClientsProvider>
      <Dashboard />
    </ClientsProvider>
  ),
});

function Dashboard() {
  const { clients, isLoading } = useClients();
  const { user } = useAuth();
  console.log(clients)
  if (isLoading) {
    return (
      <div className="h-[80vh] w-full flex flex-col items-center justify-center gap-4">
        <Loader2 className="h-10 w-10 text-primary animate-spin" />
        <p className="text-muted-foreground text-xs font-bold tracking-widest uppercase">Sincronizando Nexus</p>
      </div>
    );
  }

  // CÁLCULO DE CONTATOS (Soma total de contatos associados em cada cliente)
  const totalContacts = clients.reduce((acc, client) => {
    return acc + (client.contacts ? client.contacts.length : 0);
  }, 0);
  
  const recentClients = [...clients]
    .sort((a, b) => new Date(b.registration).getTime() - new Date(a.registration).getTime())
    .slice(0, 3);

  const stats = [
    { label: "Clientes", value: clients.length, icon: Users },
    { label: "Contatos Associados", value: totalContacts, icon: UserPlus },
    { label: "Operador", value: user?.name.split(' ')[0] || "Usuário", icon: UserCheck },
  ];

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-10">
      <div className="flex flex-col gap-1">
        <p className="text-muted-foreground text-xs font-bold uppercase tracking-wider">Painel de Controle</p>
        <h1 className="text-4xl font-bold tracking-tight">
          <Typewriter text={`Olá, ${user?.name.split(' ')[0]}.`} />
        </h1>
      </div>

      {/* Stats - Estilo Flat/Clean */}
      <motion.div
        initial="hidden" animate="visible"
        variants={{ visible: { transition: { staggerChildren: 0.05 } } }}
        className="grid grid-cols-1 md:grid-cols-3 gap-4"
      >
        {stats.map((s) => (
          <motion.div
            key={s.label}
            variants={{ hidden: { opacity: 0, y: 10 }, visible: { opacity: 1, y: 0 } }}
            className="bg-card border border-border rounded-xl p-6 transition-all"
          >
            <s.icon className="h-5 w-5 text-primary mb-4" />
            <div className="text-3xl font-bold tabular-nums">{s.value}</div>
            <p className="text-sm text-muted-foreground font-medium mt-1">{s.label}</p>
          </motion.div>
        ))}
      </motion.div>

      <div className="grid lg:grid-cols-3 gap-6">
        
        {/* Recentes */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm uppercase tracking-widest flex items-center gap-2">
              <LayoutGrid className="h-4 w-4 text-primary" /> Clientes Recentes
            </h3>
            <Link to="/clients" className="text-[10px] font-black text-primary hover:underline transition">
              VER TODOS
            </Link>
          </div>

          <div className="space-y-2">
            {recentClients.length > 0 ? (
              recentClients.map((client) => (
                <div key={client.id} className="flex items-center justify-between p-4 bg-card border border-border rounded-xl group hover:border-primary/50 transition-all">
                  <div className="flex items-center gap-4">
                    <div className="h-10 w-10 rounded bg-secondary flex items-center justify-center font-bold text-primary text-xs">
                      {client.fullName.substring(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold uppercase tracking-tight">{client.fullName}</h4>
                      <p className="text-[10px] text-muted-foreground font-bold">
                        {client.contacts?.length || 0} CONTATOS • REGISTRO: {new Date(client.registration).toLocaleDateString('pt-BR')}
                      </p>
                    </div>
                  </div>
                  <Link to="/clients" className="p-2 opacity-0 group-hover:opacity-100 transition-all">
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              ))
            ) : (
              <div className="p-10 border border-dashed rounded-xl text-center text-muted-foreground text-xs font-bold uppercase">
                Base de dados vazia
              </div>
            )}
          </div>
        </div>

        {/* Módulo - Removido o Blur e Cores Escuras, voltando para Identidade Nexus */}
        <div className="space-y-4">
          <h3 className="font-bold text-sm uppercase tracking-widest">Módulos</h3>
          <Link 
            to="/clients" 
            className="block p-6 rounded-xl border border-border bg-card hover:border-primary/50 transition-all group relative overflow-hidden"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Users className="h-5 w-5 text-primary" />
              </div>
              <h4 className="font-bold text-base uppercase tracking-tight">Gerenciar Base</h4>
            </div>
            
            <p className="text-muted-foreground text-xs leading-relaxed mb-6 font-medium">
              Acesso ao CRUD de clientes, gestão de contatos secundários e geração de relatórios consolidados em PDF.
            </p>

            <div className="flex items-center gap-2 text-primary text-[10px] font-black uppercase tracking-widest">
              Acessar Módulo <ArrowRight className="h-3 w-3 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>
        </div>

      </div>
    </div>
  );
}