import { createBrowserRouter } from "react-router";
import { HomePage } from "./pages/HomePage";
import { CheckinPage } from "./pages/CheckinPage";
import { RecordsPage } from "./pages/RecordsPage";
import { AchievementsPage } from "./pages/AchievementsPage";
import { RankingPage } from "./pages/RankingPage";
import { ProfilePage } from "./pages/ProfilePage";
import { Layout } from "./components/Layout";
import { AdminPage } from "./pages/AdminPage";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Layout,
    children: [
      { index: true, Component: HomePage },
      { path: "checkin", Component: CheckinPage },
      { path: "records", Component: RecordsPage },
      { path: "achievements", Component: AchievementsPage },
      { path: "ranking", Component: RankingPage },
      { path: "profile", Component: ProfilePage },
      { path: "admin", Component: AdminPage },
    ],
  },
]);
