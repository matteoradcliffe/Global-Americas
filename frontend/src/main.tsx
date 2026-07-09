import React from "react";
import ReactDOM from "react-dom/client";

import "./index.css";

import "@fontsource/roboto/300.css";
import "@fontsource/roboto/400.css";
import "@fontsource/roboto/500.css";
import "@fontsource/roboto/700.css";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import DatasetViewerPage from "./pages/DatasetViewerPage/DatasetViewerPage.tsx";
import { ThemeProvider } from "@mui/material";
import theme from "./theme.ts";
import AdminLoginPage from "./pages/AdminLoginPage/AdminLoginPage.tsx";
import DatasetListPage from "./pages/DatasetListPage/DatasetListPage.tsx";
import DatasetForm from "./components/DatasetForm/DatasetForm.tsx";
import { AuthProvider } from "./helpers/AuthProvider.tsx";
import RoleRoute from "./helpers/RoleRoute.tsx";
import { Role } from "./types/Role.ts";
import SaveLink from "./writeLink.tsx";
import AdminDashboardPage from "./pages/AdminDashboardPage/AdminDashboardPage.tsx";
import BlogPage from "./pages/BlogPage/BlogPage.tsx";
import BlogPostPage from "./pages/BlogPostPage/BlogPostPage.tsx";


const router = createBrowserRouter(
  [
    {
      path: "/",
      children: [
        { path: "", element: <DatasetListPage /> },
        { path: "login", element: <AdminLoginPage /> },
        { path: "dataset", element: <DatasetViewerPage /> },
        { path: "blog", element: <BlogPage /> },
        { path: "blog/:slug", element: <BlogPostPage /> },
        { path: "datasetListPage", element: <DatasetListPage /> },
        { path: "datasetForm", element: <DatasetForm /> },
        { path: "admin", element: <AdminDashboardPage /> },
        { path: "adminTest", element: <RoleRoute requiredRole={[Role.ADMIN]} /> },
        {path: "saveLink", element: <SaveLink />},
      ],
    },
  ],
  {
    basename: import.meta.env.BASE_URL,
  },
);

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <ThemeProvider theme={theme}>
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </ThemeProvider>
  </React.StrictMode>,
);
