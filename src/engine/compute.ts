import { ComputeEngine, type Expression, isSymbol } from "@cortex-js/compute-engine";

export type AngleMode = "rad" | "deg";
export type DisplayMode = "symbolic" | "numeric";

export interface EvalResult {
  latex: string;
  error: string | null;
}

let ce = new ComputeEngine();

export function getEngine(): ComputeEngine {
  return ce;
}

export function resetEngine(): void {
  ce = new ComputeEngine();
}

function isAssignment(latex: string): { symbol: string; valueLatex: string } | null {
  // Match patterns like "x := expr" or "f(x) := expr"
  // MathLive renders := as \coloneq or \coloneqq
  const assignMatch = latex.match(/^(.+?)\\coloneq\s*(.+)$/);
  if (assignMatch) {
    return { symbol: assignMatch[1].trim(), valueLatex: assignMatch[2].trim() };
  }
  const literalMatch = latex.match(/^(.+?):=\s*(.+)$/);
  if (literalMatch) {
    return { symbol: literalMatch[1].trim(), valueLatex: literalMatch[2].trim() };
  }
  return null;
}

function isFunctionDef(symbolLatex: string): { name: string; params: string[] } | null {
  // Match f(x), g(x,y), etc.
  const match = symbolLatex.match(/^([a-zA-Z]\\?\w*)\s*\\left\((.+?)\\right\)$/);
  if (match) {
    return { name: match[1], params: match[2].split(",").map((p) => p.trim()) };
  }
  const simpleMatch = symbolLatex.match(/^([a-zA-Z]\w*)\s*\((.+?)\)$/);
  if (simpleMatch) {
    return { name: simpleMatch[1], params: simpleMatch[2].split(",").map((p) => p.trim()) };
  }
  return null;
}

function getSymbolName(expr: Expression): string | undefined {
  if (isSymbol(expr)) {
    return expr.symbol;
  }
  // Fallback: try to extract from the toString representation
  const str = expr.toString();
  if (/^[a-zA-Z_]\w*$/.test(str)) {
    return str;
  }
  return undefined;
}

export function evaluate(
  latex: string,
  mode: DisplayMode,
  _angleMode: AngleMode,
  precision: number
): EvalResult {
  if (!latex || latex.trim() === "") {
    return { latex: "", error: null };
  }

  try {
    const assignment = isAssignment(latex);

    if (assignment) {
      const funcDef = isFunctionDef(assignment.symbol);

      if (funcDef) {
        // Function definition: f(x) := expr
        const valueExpr = ce.parse(assignment.valueLatex);
        const fnExpr = ce.box([
          "Function",
          valueExpr,
          ...funcDef.params.map((p) => ce.parse(p)),
        ]);
        ce.assign(funcDef.name, fnExpr);

        const resultLatex =
          mode === "numeric" ? valueExpr.N().latex : valueExpr.simplify().latex;
        return { latex: resultLatex, error: null };
      } else {
        // Variable assignment: x := expr
        const symbolExpr = ce.parse(assignment.symbol);
        const valueExpr = ce.parse(assignment.valueLatex);

        let result: Expression;
        if (mode === "numeric") {
          result = valueExpr.N();
        } else {
          result = valueExpr.evaluate();
        }

        const name = getSymbolName(symbolExpr);
        if (name) {
          ce.assign(name, result);
        }

        return { latex: result.latex, error: null };
      }
    }

    // Regular expression evaluation
    const expr = ce.parse(latex);

    let result: Expression;
    if (mode === "numeric") {
      ce.precision = precision;
      result = expr.N();
    } else {
      result = expr.evaluate();
      if (result.latex === latex) {
        result = expr.simplify();
      }
    }

    if (result.latex === "" || result.latex === latex) {
      return { latex: result.latex || latex, error: null };
    }

    return { latex: result.latex, error: null };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Evaluation error";
    return { latex: "", error: message };
  }
}

export function applyOperation(
  latex: string,
  operation: "simplify" | "expand" | "factor" | "solve"
): EvalResult {
  if (!latex || latex.trim() === "") {
    return { latex: "", error: null };
  }

  try {
    const expr = ce.parse(latex);
    let result: Expression;

    switch (operation) {
      case "simplify":
        result = expr.simplify();
        break;
      case "expand":
        result = ce.box(["Expand", expr]).evaluate();
        break;
      case "factor":
        result = ce.box(["Factor", expr]).evaluate();
        break;
      case "solve":
        result = ce.box(["Solve", expr, "x"]).evaluate();
        break;
      default:
        return { latex: expr.latex, error: null };
    }

    return { latex: result.latex, error: null };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Operation failed";
    return { latex: "", error: message };
  }
}
