import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Typewriter } from "@/components/Typewriter";
import { Sparkles } from "lucide-react";

export const Route = createFileRoute("/auth")({
  component: AuthPage,
});

function AuthPage() {
  const [mode, setMode] = useState<"login" | "register">("login");
  const isLogin = mode === "login";
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({ name: "", email: "", password: "", role: "" });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      if (isLogin) {
        await login(form.email, form.password);
        toast.success("Bem-vindo de volta!");
      } else {
        if (!form.name || !form.role) throw new Error("Preencha todos os campos");
        await register(form);
        toast.success("Conta criada!");
      }
      navigate({ to: "/dashboard" });
    } catch (err: any) {
      toast.error(err.message || "Erro");
    } finally { setLoading(false); }
  }

  const formPanel = (
    <div className="h-full w-full flex items-center justify-center p-8 md:p-16 bg-background">
      <motion.div
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
        className="w-full max-w-md"
      >
        <div className="flex items-center gap-2 mb-6">
          <div className="w-9 h-9 rounded-md bg-primary grid place-items-center text-primary-foreground font-bold">N</div>
          <span className="font-bold text-lg tracking-tight">Nexus CRM</span>
        </div>
        <h1 className="text-3xl font-bold mb-1">
          <Typewriter text={isLogin ? "Bem-vindo de volta." : "Crie sua conta."} />
        </h1>
        <p className="text-muted-foreground mb-8 text-sm">
          {isLogin ? "Acesse para gerenciar seus clientes." : "Comece a organizar seu CRM em segundos."}
        </p>

        <form onSubmit={submit} className="space-y-4">
          <AnimatePresence initial={false}>
            {!isLogin && (
              <motion.div
                key="extra"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="space-y-4 overflow-hidden"
              >
                <div>
                  <Label>Nome</Label>
                  <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                </div>
                <div>
                  <Label>Cargo</Label>
                  <Input placeholder="Ex: Gerente Comercial" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          <div>
            <Label>E-mail</Label>
            <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          </div>
          <div>
            <Label>Senha</Label>
            <Input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
          </div>
          <Button type="submit" disabled={loading} className="w-full btn-glow">
            {loading ? "Aguarde..." : isLogin ? "Entrar" : "Criar conta"}
          </Button>
        </form>

        <p className="text-sm text-muted-foreground mt-6 text-center">
          {isLogin ? "Não tem uma conta?" : "Já tem uma conta?"}{" "}
          <button onClick={() => setMode(isLogin ? "register" : "login")} className="text-primary font-medium hover:underline">
            {isLogin ? "Criar agora" : "Entrar"}
          </button>
        </p>
      </motion.div>
    </div>
  );

  const visualPanel = (
    <div className="h-full w-full relative overflow-hidden bg-gradient-to-br from-primary/40 via-background to-background">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,oklch(0.55_0.25_295/0.4),transparent_60%)]" />
      <div className="absolute inset-0 opacity-30"
           style={{ backgroundImage: "linear-gradient(oklch(0.55 0.25 295 /.2) 1px, transparent 1px), linear-gradient(90deg, oklch(0.55 0.25 295 /.2) 1px, transparent 1px)", backgroundSize: "40px 40px" }} />
      <div className="relative z-10 h-full flex flex-col justify-end p-12">
        <Sparkles className="h-10 w-10 text-primary mb-4" />
        <h2 className="text-4xl font-bold leading-tight">CRM premium para times que vendem mais.</h2>
        <p className="text-muted-foreground mt-3 max-w-md">Auditoria completa, contatos vinculados e relatórios prontos para exportação.</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen w-full grid grid-cols-1 md:grid-cols-2 relative overflow-hidden bg-background">
      <motion.div
        animate={{ x: isLogin ? "0%" : "100%" }}
        transition={{ type: "spring", stiffness: 80, damping: 18 }}
        className="hidden md:block absolute inset-y-0 left-0 w-1/2"
      >
        {formPanel}
      </motion.div>
      <motion.div
        animate={{ x: isLogin ? "0%" : "-100%" }}
        transition={{ type: "spring", stiffness: 80, damping: 18 }}
        className="hidden md:block absolute inset-y-0 right-0 w-1/2"
      >
        {visualPanel}
      </motion.div>
      <div className="md:hidden">{formPanel}</div>
    </div>
  );
}
