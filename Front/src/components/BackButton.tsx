import { useNavigate, useRouter } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export function BackButton({ to, label = "Voltar" }: { to?: string; label?: string }) {
  const router = useRouter();
  const navigate = useNavigate();
  return (
    <Button
      variant="ghost"
      size="sm"
      className="gap-2 -ml-2 text-muted-foreground hover:text-foreground"
      onClick={() => (to ? navigate({ to }) : router.history.back())}
    >
      <ArrowLeft className="h-4 w-4" /> {label}
    </Button>
  );
}
