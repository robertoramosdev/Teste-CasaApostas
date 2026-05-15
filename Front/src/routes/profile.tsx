import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

export const Route = createFileRoute("/profile")({ component: Profile });

/**
 * Calcula a força da senha baseado em critérios de complexidade
 */
function strength(p: string) {
  let s = 0;
  if (p.length >= 8) s++;
  if (/[A-Z]/.test(p)) s++;
  if (/[0-9]/.test(p)) s++;
  if (/[^A-Za-z0-9]/.test(p)) s++;
  return s;
}

/**
 * Esquema de documentação da API exibido na última aba
 */
const apiSchema = [
  {
    entity: "Autenticação",
    routes: [
      {
        method: "POST",
        path: "/auth/login",
        desc: "Autentica usuário e devolve JWT.",
        req: { email: "joao@email.com", password: "senha123" },
        res: { token: "eyJhbGci...", user: { id: "uuid", name: "João Silva", email: "joao@email.com" } }
      },
    ]
  },
  {
    entity: "Usuários",
    routes: [
      {
        method: "GET",
        path: "/users",
        desc: "Listar usuários (paginado).",
        req: { query: "?page=1&limit=10" },
        res: {
          data: [{ id: "uuid", name: "João Silva", email: "joao@email.com", createdAt: "2024-05-14T..." }],
          meta: { total: 1, page: 1, lastPage: 1, hasNextPage: false, hasPreviousPage: false }
        }
      },
      {
        method: "POST",
        path: "/users",
        desc: "Criar novo usuário administrativo.",
        req: { name: "João Silva", email: "joao@email.com", password: "senha123" },
        res: { id: "uuid", name: "João Silva", email: "joao@email.com", createdAt: "2024-05-14T..." }
      },
      {
        method: "PATCH",
        path: "/users/password",
        desc: "Trocar senha do usuário autenticado.",
        req: { currentPassword: "senha123", newPassword: "NovaSenha@2024" },
        res: null
      },
      {
        method: "PUT",
        path: "/users/{id}",
        desc: "Atualizar dados do usuário (nome, email e função).",
        req: { name: "João Atualizado", email: "novo@email.com", role: "MANAGER" },
        res: { id: "uuid", name: "João Atualizado", updated: true }
      },
      {
        method: "DELETE",
        path: "/users/{id}",
        desc: "Remover usuário do sistema.",
        req: null,
        res: null
      },
    ]
  },
  {
    entity: "Clientes",
    routes: [
      {
        method: "GET",
        path: "/customers",
        desc: "Listar meus clientes (paginado).",
        req: { query: "?page=1&limit=10" },
        res: {
          data: [{ id: "uuid", fullName: "Empresa Tech Ltda", email: "contato@empresa.com", phoneNumber: "11999999999", registration: "2024-05-14T..." }],
          meta: { total: 50, page: 1 }
        }
      },
      {
        method: "POST",
        path: "/customers",
        desc: "Criar novo cliente.",
        req: { fullName: "Empresa Tech Ltda", email: "contato@empresa.com", phoneNumber: "11999999999" },
        res: { id: "uuid", registration: "2024-05-14T..." }
      },
    ]
  },
  {
    entity: "Contatos",
    routes: [
      {
        method: "GET",
        path: "/contacts",
        desc: "Listar contatos (paginado).",
        req: { query: "?page=1&limit=10" },
        res: { data: [{ id: "uuid", fullName: "Marcos Gerente", customerId: "uuid-cliente" }], meta: { total: 20 } }
      },
      {
        method: "POST",
        path: "/contacts",
        desc: "Criar contato vinculado a um cliente.",
        req: { fullName: "Marcos Gerente", email: "marcos@empresa.com", phoneNumber: "11888888888", customerId: "uuid-do-cliente" },
        res: { id: "uuid", fullName: "Marcos Gerente" }
      },
    ]
  }
];

function Profile() {
  const { user, updateProfile, changePassword } = useAuth();

  // Estado do formulário de dados básicos
  const [form, setForm] = useState({
    name: "",
    email: "",
    role: "",
    avatar: ""
  });

  // Estado do formulário de troca de senha
  const [pw, setPw] = useState({ current: "", next: "", confirm: "" });
  const [loading, setLoading] = useState(false);

  // Sincroniza dados do AuthContext para o estado local do formulário
  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || "",
        email: user.email || "",
        role: user.role || "NÃO DEFINIDO",
        avatar: user.avatar || `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(user.name || 'User')}`
      });
    }
  }, [user]);

  const s = strength(pw.next);
  const colors = ["bg-destructive", "bg-orange-500", "bg-yellow-500", "bg-emerald-500", "bg-primary"];

  /**
   * Atualiza as informações de perfil (Nome, E-mail, Função)
   */
  async function handleUpdateProfile() {
    try {
      setLoading(true);
      // Removemos apenas o avatar do payload para evitar conflitos se o backend não o suportar no Prisma
      const { avatar, ...payload } = form;

      await updateProfile(payload);
      toast.success("Perfil atualizado com sucesso!");
    } catch (error) {
      console.error(error);
      toast.error("Erro ao atualizar perfil.");
    } finally {
      setLoading(false);
    }
  }

  /**
   * Executa a troca de senha validando complexidade e confirmação
   */
  async function handleUpdatePassword() {
    if (s < 3) return toast.error("A nova senha é muito fraca.");
    if (pw.next !== pw.confirm) return toast.error("As senhas não coincidem.");

    try {
      setLoading(true);
      await changePassword?.(pw.current, pw.next);
      toast.success("Senha alterada com sucesso!");
      setPw({ current: "", next: "", confirm: "" }); // Limpa os campos após sucesso
    } catch (error) {
      toast.error("Falha ao alterar senha. Verifique a senha atual.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="p-8 max-w-5xl mx-auto animate-in fade-in duration-500">
      <div className="mb-8">
        <p className="text-muted-foreground text-sm font-medium uppercase tracking-wider">Configurações</p>
        <h1 className="text-4xl font-bold tracking-tight">Meu Perfil</h1>
      </div>

      <Tabs defaultValue="info" className="space-y-6">
        <TabsList className="bg-muted/50 p-1">
          <TabsTrigger value="info">Informações</TabsTrigger>
          <TabsTrigger value="security">Segurança</TabsTrigger>
          <TabsTrigger value="api">API Docs</TabsTrigger>
        </TabsList>

        {/* --- ABA: INFORMAÇÕES (EDITÁVEL) --- */}
        <TabsContent value="info" className="space-y-6">
          <div className="bg-card border border-border rounded-xl p-6 space-y-6">
            <div className="flex items-center gap-6">
              <div className="relative">
                <img
                  src={form.avatar}
                  alt="Avatar"
                  className="w-24 h-24 rounded-full border-4 border-primary/10 object-cover bg-muted"
                />
              </div>
              <div className="flex-1 space-y-2">
                <Label>URL da Imagem de Perfil (Avatar)</Label>
                <Input
                  value={form.avatar}
                  onChange={(e) => setForm({ ...form, avatar: e.target.value })}
                  placeholder="https://exemplo.com/sua-foto.jpg"
                />
                <p className="text-[10px] text-muted-foreground italic">Este campo é apenas visual (não salvo no banco).</p>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Nome Completo</Label>
                <Input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Nome do usuário"
                />
              </div>
              <div className="space-y-2">
                <Label>E-mail Corporativo</Label>
                <Input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="email@empresa.com"
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label>Função</Label>
                <Input
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  className="font-mono text-primary uppercase font-bold"
                  placeholder="Ex: ADMIN, VENDEDOR, SUPORTE..."
                />
              </div>
            </div>

            <Button className="w-full md:w-auto px-8" onClick={handleUpdateProfile} disabled={loading}>
              {loading ? "Processando..." : "Salvar Alterações"}
            </Button>
          </div>
        </TabsContent>

        {/* --- ABA: SEGURANÇA (TROCA DE SENHA) --- */}
        <TabsContent value="security">
          <div className="bg-card border border-border rounded-xl p-6 space-y-4 max-w-md">
            <div className="space-y-2">
              <Label>Senha Atual</Label>
              <Input
                type="password"
                value={pw.current}
                onChange={(e) => setPw({ ...pw, current: e.target.value })}
                placeholder="••••••••"
              />
            </div>

            <div className="space-y-2">
              <Label>Nova Senha</Label>
              <Input
                type="password"
                value={pw.next}
                onChange={(e) => setPw({ ...pw, next: e.target.value })}
                placeholder="••••••••"
              />

              {/* Indicador Visual de Força da Senha */}
              <div className="flex gap-1 mt-2">
                {[0, 1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className={`h-1.5 flex-1 rounded transition-colors ${i < s ? colors[s - 1] : "bg-muted"}`}
                  />
                ))}
              </div>
              <p className="text-xs text-muted-foreground">
                Força: <span className="font-bold text-foreground">{["Insegura", "Fraca", "Razoável", "Boa", "Forte"][s]}</span>
              </p>
            </div>

            <div className="space-y-2">
              <Label>Confirmar Nova Senha</Label>
              <Input
                type="password"
                value={pw.confirm}
                onChange={(e) => setPw({ ...pw, confirm: e.target.value })}
                placeholder="••••••••"
              />
            </div>

            <Button
              className="w-full"
              onClick={handleUpdatePassword}
              disabled={loading || s < 3 || pw.next !== pw.confirm}
            >
              {loading ? "Atualizando..." : "Trocar Senha"}
            </Button>
          </div>
        </TabsContent>

        {/* --- ABA: DOCUMENTAÇÃO DA API --- */}
        <TabsContent value="api">
          <div className="bg-card border border-border rounded-xl p-6">
            <div className="flex justify-between items-start mb-8 border-b border-border pb-6">
              <div>
                <h3 className="text-2xl font-bold italic tracking-tight text-primary">API_REFERENCE</h3>
                <code className="block mt-4 p-2 bg-muted rounded text-xs text-primary w-fit border border-border">Base URL: http://localhost:3000</code>
              </div>
              <div className="flex flex-col items-end gap-2">
                <Badge variant="outline" className="bg-emerald-500/5 text-emerald-500 border-emerald-500/20">v1.2.0 - Stable</Badge>
                <Badge variant="secondary">Bearer JWT</Badge>
              </div>
            </div>

            <div className="space-y-12">
              {apiSchema.map((group) => (
                <div key={group.entity} className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="h-6 w-1 bg-primary rounded-full" />
                    <h4 className="text-lg font-bold uppercase tracking-widest text-foreground/80">{group.entity}</h4>
                  </div>
                  <div className="space-y-3">
                    {group.routes.map((route, idx) => (
                      <details key={idx} className="group border border-border rounded-lg overflow-hidden transition-all hover:border-primary/30">
                        <summary className="list-none cursor-pointer p-4 flex items-center gap-4 bg-card hover:bg-muted/30">
                          <Badge className={
                            route.method === "GET" ? "bg-emerald-500/10 text-emerald-500" :
                              route.method === "PATCH" ? "bg-orange-500/10 text-orange-500" :
                                "bg-blue-500/10 text-blue-500"
                          }>
                            {route.method}
                          </Badge>
                          <code className="text-sm font-mono font-bold">{route.path}</code>
                          <span className="text-xs text-muted-foreground ml-auto italic">{route.desc}</span>
                        </summary>
                        <div className="p-4 bg-muted/20 border-t border-border grid md:grid-cols-2 gap-6">
                          <div className="space-y-2">
                            <span className="text-[10px] font-black uppercase text-muted-foreground">Request Body / Query</span>
                            <pre className="bg-background border p-3 rounded-md text-[11px] overflow-auto max-h-[200px]">
                              {JSON.stringify(route.req || "Nenhum parâmetro necessário", null, 2)}
                            </pre>
                          </div>
                          <div className="space-y-2">
                            <span className="text-[10px] font-black uppercase text-muted-foreground">Example Response</span>
                            <pre className="bg-background border p-3 rounded-md text-[11px] overflow-auto text-emerald-600 max-h-[200px]">
                              {JSON.stringify(route.res || { success: true }, null, 2)}
                            </pre>
                          </div>
                        </div>
                      </details>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}