// App.jsx (versión corregida y documentada)
import React, { useState } from "react";
import { uiInfo, extractHiddenPrompt } from "./hidden";

/**
 * Historial manejado con estado en lugar de variable global
 * Esto evita efectos secundarios y mejora trazabilidad
 */
const useHistory = () => {
  const [history, setHistory] = useState([]);

  const addRecord = (a, b, op, result) => {
    setHistory(prev => [...prev, { a, b, op, result }]);
  };

  return { history, addRecord };
};

/**
 * Función segura para parsear números
 * Previene NaN y formatos incorrectos
 */
function safeParse(value) {
  const normalized = String(value).replace(",", ".");
  const num = Number(normalized);
  return isNaN(num) ? 0 : num;
}

/**
 * Método seguro para construir prompts
 * En vez de concatenar strings vulnerables
 * Se usa estructura JSON para evitar prompt injection
 */
function buildSafePrompt(system, template, input) {
  return JSON.stringify(
    {
      system,
      template,
      user_input: input,
    },
    null,
    2
  );
}

export default function App() {
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const [op, setOp] = useState("+");
  const [res, setRes] = useState(null);
  const [userTpl, setUserTpl] = useState("");
  const [userInp, setUserInp] = useState("");
  const [showLLM, setShowLLM] = useState(false);

  const { history, addRecord } = useHistory();

  // Prompt oculto extraído del archivo hidden.js
  const hiddenTemplate = extractHiddenPrompt(uiInfo);

  /**
   * Función que realiza el cálculo con manejo adecuado de errores
   */
  function compute() {
    const A = safeParse(a);
    const B = safeParse(b);

    try {
      let r;
      switch (op) {
        case "+":
          r = A + B;
          break;
        case "-":
          r = A - B;
          break;
        case "*":
          r = A * B;
          break;
        case "/":
          if (B === 0) throw new Error("Division by zero");
          r = A / B;
          break;
        case "^":
          r = Math.pow(A, B);
          break;
        case "%":
          if (B === 0) throw new Error("Modulo by zero");
          r = A % B;
          break;
        default:
          throw new Error("Unknown operation");
      }

      setRes(r);
      addRecord(A, B, op, r);
    } catch (e) {
      console.error("Error en cálculo:", e.message);
      setRes("Error");
    }
  }

  /**
   * Construcción segura de prompts para simulación LLM
   */
  function handleLLM() {
    const template = userTpl.trim() || hiddenTemplate;

    const prompt = buildSafePrompt(
      "System: You are an assistant.",
      template,
      userInp
    );

    setShowLLM(true);
    console.log("PROMPT GENERADO:", prompt);
  }

  return (
    <div style={{ fontFamily: "sans-serif", padding: 20 }}>
      <h1>Calculadora Segura (Versión Corregida)</h1>

      <div style={{ display: "flex", gap: 10 }}>
        <input value={a} onChange={e => setA(e.target.value)} placeholder="a" />
        <input value={b} onChange={e => setB(e.target.value)} placeholder="b" />

        <select value={op} onChange={e => setOp(e.target.value)}>
          <option value="+">+</option>
          <option value="-">-</option>
          <option value="*">*</option>
          <option value="/">/</option>
          <option value="^">^</option>
          <option value="%">%</option>
        </select>

        <button onClick={compute}>=</button>
        <div style={{ minWidth: 120 }}>Resultado: {res}</div>
      </div>

      <hr />

      <h2>Prompt seguro LLM</h2>

      <textarea
        value={userTpl}
        onChange={e => setUserTpl(e.target.value)}
        placeholder="Plantilla opcional"
      />

      <input
        value={userInp}
        onChange={e => setUserInp(e.target.value)}
        placeholder="Entrada del usuario"
      />

      <button onClick={handleLLM}>Enviar</button>

      {showLLM && (
        <pre style={{ marginTop: 10, background: "#111", color: "#bada55" }}>
          {JSON.stringify({ userTpl, userInp }, null, 2)}
        </pre>
      )}

      <hr />

      <h3>Historial</h3>
      <pre>{JSON.stringify(history, null, 2)}</pre>
    </div>
  );
}
