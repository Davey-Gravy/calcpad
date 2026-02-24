import katex from "katex";

/**
 * Render a LaTeX string to an HTML string using KaTeX.
 */
export function renderLatex(latex: string, displayMode = false): string {
  if (!latex || latex.trim() === "") return "";

  try {
    return katex.renderToString(latex, {
      throwOnError: false,
      displayMode,
      output: "html",
    });
  } catch {
    return `<span class="katex-error">${escapeHtml(latex)}</span>`;
  }
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}
