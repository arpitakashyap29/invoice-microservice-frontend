import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { BrowserRouter } from "react-router-dom";
import { CookiesProvider } from "react-cookie";
import Errorboundary from "./services/errorBoundarry";

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
    <CookiesProvider>
      <BrowserRouter future={{ v7_relativeSplatPath: true }}>
        <Errorboundary fallback="Something Went Wrong">
          <App />
        </Errorboundary>
      </BrowserRouter>
    </CookiesProvider>
);