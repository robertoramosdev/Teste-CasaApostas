import { useEffect, useState } from "react";

export function Typewriter({ text, speed = 55, className }: { text: string; speed?: number; className?: string }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    setI(0);
    const id = setInterval(() => setI((p) => (p < text.length ? p + 1 : p)), speed);
    return () => clearInterval(id);
  }, [text, speed]);
  return (
    <span className={className}>
      {text.slice(0, i)}
      <span className="inline-block w-[2px] h-[0.9em] bg-primary translate-y-1 ml-0.5 animate-pulse" />
    </span>
  );
}
