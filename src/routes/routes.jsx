import { Suspense } from "react";
import Dashboard from "../components/pages/Dashboard";
import { Route, Routes } from "react-router-dom";
import InvoiceTemplate from "../components/pages/InvoiceTemplate";
import InvoiceForm from "../components/pages/InvoiceTemplate/InvoiceForm/Form";
import InvoiceCreationForm from "../components/pages/InvoiceTemplate/InvoiceForm/form4";

const routes = [
  {
    path: "/",
    element: <Dashboard />,
  },
  {
    path: "/dashboard",
    element: <Dashboard />,
  },
  {
    path: "templates/template-form/:id?",
    element: <InvoiceCreationForm />,
  },
  {
    path: "/templates",
    element: <InvoiceTemplate />,
  },
];

export default routes;
