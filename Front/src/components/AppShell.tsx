import { Link, useRouterState, useNavigate } from "@tanstack/react-router";
import { LayoutDashboard, Users, FileBarChart2, User as UserIcon, LogOut, Sun, Moon, Menu, X } from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeContext";
import { Button } from "@/components/ui/button";

const items = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/clients", label: "Clientes", icon: Users },
  { to: "/profile", label: "Perfil", icon: UserIcon },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(true);
  const { user, logout } = useAuth();
  const { theme, toggle } = useTheme();
  const path = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex bg-background text-foreground">
      <motion.aside
        animate={{ width: open ? 240 : 72 }}
        transition={{ duration: 0.25 }}
        className="bg-sidebar border-r border-sidebar-border flex flex-col sticky top-0 h-screen"
      >
        <div className="h-16 flex items-center justify-between px-4 border-b border-sidebar-border">
          <AnimatePresence>
            {open && (
              <motion.div
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="flex items-center gap-2"
              >
                <div className="w-8 h-8 rounded-md bg-primary grid place-items-center text-primary-foreground font-bold">N</div>
                <span className="font-bold tracking-tight">Nexus CRM</span>
              </motion.div>
            )}
          </AnimatePresence>
          <Button variant="ghost" size="icon" onClick={() => setOpen((o) => !o)} className="shrink-0">
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </Button>
        </div>

        <nav className="flex-1 p-2 space-y-1">
          {items.map((it) => {
            const active = path.startsWith(it.to);
            return (
              <Link
                key={it.to}
                to={it.to}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-sm transition-colors ${
                  active
                    ? "bg-primary/15 text-primary border border-primary/30"
                    : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                }`}
              >
                <it.icon className="h-4 w-4 shrink-0" />
                {open && <span>{it.label}</span>}
              </Link>
            );
          })}
        </nav>

        <div className="p-2 border-t border-sidebar-border space-y-1">
          <button
            onClick={toggle}
            className="w-full flex items-center cursor-pointer gap-3 px-3 py-2.5 rounded-md text-sm hover:bg-sidebar-accent"
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            {open && <span>{theme === "dark" ? "Light mode" : "Dark mode"}</span>}
          </button>
          <button
            onClick={() => { logout(); navigate({ to: "/auth" }); }}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm cursor-pointer hover:bg-destructive/15 hover:text-destructive"
          >
            <LogOut className="h-4 w-4" />
            {open && <span>Sair</span>}
          </button>
          {open && user && (
            <div className="flex items-center gap-2 px-2 py-2 mt-1">
              <img src={user.avatar} alt={user.name} className="w-8 h-8 rounded-full border border-border" />
              <div className="text-xs leading-tight">
                <div className="font-medium truncate">{user.name}</div>
                <div className="text-muted-foreground truncate">{user.role}</div>
              </div>
            </div>
          )}
        </div>
      </motion.aside>

      <main className="flex-1 min-w-0">
        {children}
      </main>
    </div>
  );
}
