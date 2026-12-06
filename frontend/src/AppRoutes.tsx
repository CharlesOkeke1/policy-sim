import { Routes, Route, useOutletContext } from "react-router-dom";
import PublicLayout from "./layouts/PublicLayout";
import AuthenticatedLayout from "./layouts/AuthenticatedLayout";

import Login from "./pages/Login";
import Home from "./pages/Home";
import SignUp from "./pages/SignUp";
import { GameInterface } from "./pages/GameInterface";
import Support from "./pages/Support";
import NotFoundPage from "./pages/NotFoundPage";
import ServerError from "./pages/ServerError";

import { useAuth } from "./services/AuthProvider";
import PageLoader from "./shared/PageLoader";
import "../src/styles/Home.css";
import Maintenance from "./pages/Maintenace";
import { Dashboard } from "./components/Dashboard";
import { NewGame } from "./components/NewGame";
import { MyGames } from "./components/MyGames";
import { Settings } from "./components/Settings";
import { HomeComponentRoute } from "./layouts/HomeComponent";
import { GlobalRankings } from "./components/GlobalRankings";
import ResetPassword from "./pages/ResetPassword";

export default function AppRoutes() {
  const { loading } = useAuth();

  if (loading) {
    return (
      <div className="loader_container">
        <PageLoader />
      </div>
    );
  }

  return (
    <Routes>
      {/* Public routes */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<SignUp />} />
        <Route path="/sign-up" element={<SignUp />} />
        <Route path="/login" element={<Login />} />
        {/* <Route path="/reset-password/:token/:timeout" element = {<ResetPassword/>}/> */}
        {/* <Route path="/support" element={<Support />} /> */}
      </Route>

      {/* Authenticated routes */}
      <Route element={<AuthenticatedLayout />}>
        <Route path="/support" element={<Support />} />
        <Route path="/home" element={<Home />}>
          <Route
            index
            path="/home/dashboard"
            element={<HomeComponentRoute component={Dashboard} />}
          />
          <Route
            path="my-games"
            element={<HomeComponentRoute component={MyGames} />}
          />
          <Route
            path="new-game"
            element={<HomeComponentRoute component={NewGame} />}
          />
          <Route
            path="settings"
            element={<HomeComponentRoute component={Settings} />}
          />
          <Route
            path="global-rankings"
            element={<HomeComponentRoute component={GlobalRankings} />}
          />
        </Route>
        {/* <Route path="/home/:sessionHash" element={<Home />}>
          <Route
            index
            path="/home/dashboard"
            element={<HomeComponentRoute component={Dashboard} />}
          />
          <Route
            path="my-games"
            element={<HomeComponentRoute component={MyGames} />}
          />
          <Route
            path="new-game"
            element={<HomeComponentRoute component={NewGame} />}
          />
          <Route
            path="settings"
            element={<HomeComponentRoute component={Settings} />}
          />
          <Route
            path="global-rankings"
            element={<HomeComponentRoute component={GlobalRankings} />}
          />
        </Route> */}
        <Route path="/game" element={<GameInterface />} />
        <Route path="/game/:gameId" element={<GameInterface />} />
        <Route path="/reset-password/:token/:timeout" element = {<ResetPassword/>}/>
      </Route>

      {/* Error routes */}
      <Route path="/server-error" element={<ServerError />} />

      {/* Catch-all */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}