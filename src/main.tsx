import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import ErrorBoundary from "./ErrorBoundary";
import "./style.css";

const root = document.getElementById("app") || document.getElementById("root") || document.body.appendChild(Object.assign(document.createElement("div"),{id:"app"}));

window.addEventListener("error", (e) => {
  console.error("Global error:", e?.error || e?.message);
});
window.addEventListener("unhandledrejection", (e:any) => {
  console.error("Unhandled rejection:", e?.reason);
});

ReactDOM.createRoot(root).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>
);
