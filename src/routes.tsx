import { createBrowserRouter } from "react-router";
import { HomePage } from "./pages/HomePage";
import { LoginPesertaPage } from "./pages/LoginPesertaPage";
import { LoginPanitiaPage } from "./pages/LoginPanitiaPage";
import { VotingDashboardPage } from "./pages/VotingDashboardPage";
import { LoginKandidatPage } from "./pages/LoginKandidatPage";
import { PanitiaDashboardPage } from "./pages/PanitiaDashboardPage";
import { KandidatDashboardPage } from "./pages/KandidatDashboardPage";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: HomePage,
  },
  {
    path: "/login-peserta",
    Component: LoginPesertaPage,
  },
  {
    path: "/login-panitia",
    Component: LoginPanitiaPage,
  },
  {
    path: "/voting",
    Component: VotingDashboardPage,
  },
  {
    path: "/login-kandidat",
    Component: LoginKandidatPage,
  },
  {
    path: "/admin",
    Component: PanitiaDashboardPage,
  },
  {
    path: "/dashboard-kandidat",
    Component: KandidatDashboardPage,
  },
]);
