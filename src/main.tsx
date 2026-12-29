import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { BrowserRouter } from "react-router";
import { Boundary } from "./Boundary";
import "./styles.css";
import { loadGuest } from "./features/history/store";

const container = document.getElementById("root");
if (!container) throw new Error("Missing application root");

void loadGuest().then(() =>
  createRoot(container).render(
    <StrictMode>
      <Boundary>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </Boundary>
    </StrictMode>,
  ),
);
