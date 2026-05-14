import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

export const Route = createFileRoute("/profile")({ component: Profile });

function strength(p: string) {
  let s = 0;
  if (p.length >= 8) s++;
  if (/[A-Z]/.test(p)) s++;
  if (/[0-9]/.test(p)) s++;
  if (/[^A-Za-z0-9]/.test(p)) s++;
  return s;
}

const endpoints = [
  { method: "POST", path: "/auth/login", desc: "Autentica usuário e devolve JWT.",
    req: { email: "user@nexus.io", password: "******" },
    res: { token: "eyJhbGciOi...", user: { id: "uuid", name: "string" } } },
  { method: "POST", path: "/auth/register", desc: "Cria nova conta.",
    req: { name: "Ana", email: "ana@x.com", password: "******", role: "Sales" },
    res: { token: "eyJ...", user: { id: "uuid" } } },
  { method: "GET", path: "/clients", desc: "Lista todos clientes do tenant.",
    req: null, res: [{ id: "uuid", name: "Acme", email: "...", createdByName: "Ana" }] },
  { method: "POST", path: "/clients", desc: "Cria cliente.",
    req: { name: "Acme", email: "ops@acme.com", phone: "+55..." },
    res: { id: "uuid", createdAt: "ISO" } },
  { method: "PUT", path: "/clients/:id", desc: "Atualiza cliente (auditado).",
    req: { name: "Novo Nome" }, res: { ok: true } },
  { method: "DELETE", path: "/clients/:id", desc: "Remove cliente e contatos.", req: null, res: { ok: true } },
  { method: "GET", path: "/clients/:id/contacts", desc: "Contatos vinculados.", req: null,
    res: [{ id: "uuid", name: "Bruno", clientId: "uuid" }] },
];

function Profile() {
  const { user, updateProfile } = useAuth();
  const [form, setForm] = useState({ name: user?.name || "", email: user?.email || "", role: user?.role || "", avatar: user?.avatar || "" });
  const [pw, setPw] = useState({ current: "", next: "" });
  const s = strength(pw.next);
  const colors = ["bg-destructive", "bg-orange-500", "bg-yellow-500", "bg-emerald-500", "bg-primary"];

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="mb-8">
        <p className="text-muted-foreground text-sm">Conta</p>
        <h1 className="text-4xl font-bold tracking-tight">Perfil</h1>
      </div>

      <Tabs defaultValue="info">
        <TabsList>
          <TabsTrigger value="info">Informações</TabsTrigger>
          <TabsTrigger value="security">Segurança</TabsTrigger>
          <TabsTrigger value="api">API Docs</TabsTrigger>
        </TabsList>

        <TabsContent value="info" className="mt-6">
          <div className="bg-card border border-border rounded-xl p-6 space-y-4">
            <div className="flex items-center gap-4">
              <img src={form.avatar} alt="" className="w-20 h-20 rounded-full border border-border" />
              <div className="flex-1">
                <Label>URL do avatar</Label>
                <Input value={form.avatar} onChange={(e) => setForm({ ...form, avatar: e.target.value })} />
              </div>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <div><Label>Nome</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
              <div><Label>Cargo</Label><Input value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} /></div>
              <div className="md:col-span-2"><Label>E-mail</Label><Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
            </div>
            <Button className="btn-glow" onClick={() => { updateProfile(form); toast.success("Perfil atualizado"); }}>Salvar</Button>
          </div>
        </TabsContent>

        <TabsContent value="security" className="mt-6">
          <div className="bg-card border border-border rounded-xl p-6 space-y-4 max-w-md">
            <div><Label>Senha atual</Label><Input type="password" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} /></div>
            <div>
              <Label>Nova senha</Label>
              <Input type="password" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} />
              <div className="flex gap-1 mt-2">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className={`h-1.5 flex-1 rounded ${i < s ? colors[s - 1] : "bg-muted"}`} />
                ))}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {s === 0 && "Comece a digitar..."}
                {s === 1 && "Fraca"}{s === 2 && "Razoável"}{s === 3 && "Boa"}{s === 4 && "Excelente"}
              </p>
            </div>
            <Button className="btn-glow" onClick={() => {
              if (s < 3) return toast.error("Senha muito fraca");
              updateProfile({ ...(user as any), password: pw.next } as any);
              toast.success("Senha alterada");
              setPw({ current: "", next: "" });
            }}>Alterar senha</Button>
          </div>
        </TabsContent>

        <TabsContent value="api" className="mt-6">
          <div className="bg-card border border-border rounded-xl p-6">
            <div className="flex items-start justify-between flex-wrap gap-2 mb-6">
              <div>
                <h3 className="text-xl font-bold">API Docs Hub</h3>
                <p className="text-sm text-muted-foreground">Base URL: <code className="text-primary">https://api.nexus-crm.io/v1</code></p>
              </div>
              <div className="flex gap-2 text-xs">
                <Badge variant="outline">Auth: Bearer JWT</Badge>
                <Badge variant="outline">Rate limit: 120 req/min</Badge>
              </div>
            </div>

            <div className="space-y-3">
              {endpoints.map((e) => (
                <details key={e.path + e.method} className="border border-border rounded-lg overflow-hidden group">
                  <summary className="cursor-pointer p-4 flex items-center gap-3 hover:bg-muted/30">
                    <Badge className={
                      e.method === "GET" ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30" :
                      e.method === "POST" ? "bg-primary/15 text-primary border-primary/30" :
                      e.method === "PUT" ? "bg-yellow-500/15 text-yellow-400 border-yellow-500/30" :
                      "bg-destructive/15 text-destructive border-destructive/30"
                    }>{e.method}</Badge>
                    <code className="font-mono">{e.path}</code>
                    <span className="text-sm text-muted-foreground ml-auto">{e.desc}</span>
                  </summary>
                  <div className="p-4 grid md:grid-cols-2 gap-4 border-t border-border bg-background/50">
                    <div>
                      <p className="text-xs uppercase text-muted-foreground mb-1">Headers</p>
                      <pre className="bg-muted/40 p-3 rounded text-xs overflow-auto"><code>Authorization: Bearer &lt;JWT&gt;{"\n"}Content-Type: application/json</code></pre>
                    </div>
                    <div>
                      <p className="text-xs uppercase text-muted-foreground mb-1">Request</p>
                      <pre className="bg-muted/40 p-3 rounded text-xs overflow-auto"><code>{e.req ? JSON.stringify(e.req, null, 2) : "—"}</code></pre>
                    </div>
                    <div className="md:col-span-2">
                      <p className="text-xs uppercase text-muted-foreground mb-1">Response 200</p>
                      <pre className="bg-muted/40 p-3 rounded text-xs overflow-auto"><code>{JSON.stringify(e.res, null, 2)}</code></pre>
                    </div>
                  </div>
                </details>
              ))}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
