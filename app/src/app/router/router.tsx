// Import Dependencies
import { createBrowserRouter, Navigate } from "react-router";

// Local Imports
import Root from "@/app/layouts/Root";
import RootErrorBoundary from "@/app/pages/errors/RootErrorBoundary";
import { SplashScreen } from "@/components/template/SplashScreen";

/**
 * Router del dashboard de Mesa de Servicio.
 * Una sola página pública (sin auth ni sidebar) montada bajo Root.
 * Las rutas protected/ghost/public del starter quedan disponibles en el repo
 * para cuando se sume el shell completo (sidebar, login, settings).
 */
const router = createBrowserRouter([
  {
    id: "root",
    Component: Root,
    hydrateFallbackElement: <SplashScreen />,
    ErrorBoundary: RootErrorBoundary,
    children: [
      {
        index: true,
        lazy: async () => ({
          Component: (await import("@/app/pages/dashboards/mesa")).default,
        }),
      },
      { path: "*", element: <Navigate to="/" replace /> },
    ],
  },
]);

export default router;
