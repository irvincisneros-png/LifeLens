import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/lexend";
import "../../app/globals.css";
import "../../app/overhaul.css";
import "../../app/gameplay.css";
import "../../app/gameplay-shell.css";
import "./pages.css";
import { GitHubPagesApp } from "./GitHubPagesApp";

const root = document.getElementById("root");

if (!root) throw new Error("LifeLens could not find its page root.");

createRoot(root).render(
  <StrictMode>
    <GitHubPagesApp />
  </StrictMode>,
);
