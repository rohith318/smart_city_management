import { useState } from "react";

import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import DashboardPage from "./pages/DashboardPage";
import CitizenProfilePage from "./pages/CitizenProfilePage";
import CityServicesPage from "./pages/CityServicesPage";
import MyRequestsPage from "./pages/MyRequestsPage";
import NewServiceRequestPage from "./pages/NewServiceRequestPage";

function App() {
  const [page, setPage] = useState("home");

  function handleNavigate(nextPage) {
    setPage(nextPage);
  }

  if (page === "login") {
    return <LoginPage onNavigate={handleNavigate} />;
  }

  if (page === "register") {
    return <RegisterPage onNavigate={handleNavigate} />;
  }

  if (page === "forgot") {
    return <ForgotPasswordPage onNavigate={handleNavigate} />;
  }

  if (page === "dashboard") {
    return <DashboardPage onNavigate={handleNavigate} />;
  }

  if (page === "profile") {
    return <CitizenProfilePage onNavigate={handleNavigate} />;
  }

  if (page === "services") {
    return <CityServicesPage onNavigate={handleNavigate} />;
  }

  if (page === "requests") {
    return <MyRequestsPage onNavigate={handleNavigate} />;
  }

  if (page === "new-request") {
    return <NewServiceRequestPage onNavigate={handleNavigate} />;
  }

  return <LandingPage onNavigate={handleNavigate} />;
}

export default App;