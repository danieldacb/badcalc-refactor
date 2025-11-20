
import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./styles.css";


 
const rootElement = document.getElementById("root");

if (!rootElement) {

  console.error("No se encontró el elemento root en el DOM.");
} else {
  try {
    const root = createRoot(rootElement);
    root.render(<App />);
  } catch (err) {
   
    console.error("Error montando la aplicación React:", err);
  }
}
