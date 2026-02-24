import { useMemo } from "react";
import { renderLatex } from "../utils/latex";

interface ResultDisplayProps {
  latex: string;
  error: string | null;
}

export function ResultDisplay({ latex, error }: ResultDisplayProps) {
  const html = useMemo(() => {
    if (error) return "";
    if (!latex) return "";
    return renderLatex(latex);
  }, [latex, error]);

  if (error) {
    return (
      <div
        className="text-[var(--color-error)] text-sm leading-relaxed"
        title={error}
      >
        {error}
      </div>
    );
  }

  if (!latex) return null;

  return (
    <div
      className="text-[var(--color-result)] leading-relaxed flex items-center"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
