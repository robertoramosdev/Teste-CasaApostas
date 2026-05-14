import React, { useState } from "react";
import { Mail, Phone, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

interface MultiTagInputProps {
  value: string[];
  onChange: (tags: string[]) => void;
  placeholder?: string;
  type: "email" | "phone";
}

export function MultiTagInput({
  value,
  onChange,
  placeholder,
  type,
}: MultiTagInputProps) {
  const [input, setInput] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value;

    if (type === "phone") {
      const digits = val.replace(/\D/g, "").slice(0, 11);
      if (digits.length > 10) {
        val = `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
      } else if (digits.length > 6) {
        val = `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
      } else if (digits.length > 2) {
        val = `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
      } else if (digits.length > 0) {
        val = `(${digits}`;
      }
    }
    setInput(val);
  };

  const addTag = (val: string) => {
    const trimmed = val.trim();
    if (!trimmed) return;

    if (type === "email") {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(trimmed)) {
        toast.error("Formato de e-mail inválido");
        return;
      }
    } else if (type === "phone") {
      const digits = trimmed.replace(/\D/g, "");
      if (digits.length < 10) {
        toast.error("Telefone incompleto");
        return;
      }
    }

    if (!value.includes(trimmed)) {
      onChange([...value, trimmed]);
      setInput(""); // Limpa o input apenas se for válido
    } else {
      toast.info("Este item já foi adicionado");
      setInput(""); 
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || (type === "email" && e.key === " ")) {
      e.preventDefault();
      addTag(input);
    } else if (e.key === "Backspace" && input === "" && value.length > 0) {
      onChange(value.slice(0, -1));
    }
  };

  return (
    <div className="flex flex-wrap gap-2 p-2 border border-border/60 bg-muted/10 rounded-md focus-within:ring-1 focus-within:ring-primary/50 transition-all min-h-[40px] items-center">
      {value.map((tag, i) => (
        <Badge key={i} variant="secondary" className="gap-1 bg-primary/10 text-primary border-primary/20 py-1 px-2">
          {type === "email" ? <Mail className="h-3 w-3" /> : <Phone className="h-3 w-3" />}
          {tag}
          <button
            type="button"
            onClick={() => onChange(value.filter((_, idx) => idx !== i))}
            className="hover:text-destructive hover:bg-destructive/10 rounded-full p-0.5 transition-colors"
          >
            <X className="h-3 w-3" />
          </button>
        </Badge>
      ))}
      <input
        type={type === "email" ? "email" : "tel"}
        className="flex-1 bg-transparent outline-none text-sm min-w-[140px] h-6 placeholder:text-muted-foreground/70"
        placeholder={value.length === 0 ? placeholder : ""}
        value={input}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        onBlur={() => {
          if (input.trim()) addTag(input);
        }}
      />
    </div>
  );
}