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

import ComplaintDashboardPage from "./pages/ComplaintDashboardPage";
import RaiseComplaintPage from "./pages/RaiseComplaintPage";
import ComplaintListPage from "./pages/ComplaintListPage";
import ComplaintDetailsPage from "./pages/ComplaintDetailsPage";
import DepartmentManagementPage from "./pages/DepartmentManagementPage";
import ComplaintTrackingPage from "./pages/ComplaintTrackingPage";

/* =========================
   PHASE 3 - WATER PAGES
========================= */

import WaterDashboardPage from "./pages/WaterDashboardPage";
import WaterZonesPage from "./pages/WaterZonesPage";
import WaterSchedulesPage from "./pages/WaterSchedulesPage";
import WaterTanksPage from "./pages/WaterTanksPage";
import WaterLeakagePage from "./pages/WaterLeakagePage";
import WaterConsumptionPage from "./pages/WaterConsumptionPage";


function App() {
  const [navigation, setNavigation] = useState({
    page: "home",
    complaintId: null,
  });

  function handleNavigate(nextPage, complaintId = null) {
    setNavigation({
      page: nextPage,
      complaintId,
    });
  }

  const { page, complaintId } = navigation;

  /* =========================
     PHASE 1 PAGES
  ========================= */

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

  /* =========================
     PHASE 2 - COMPLAINT PAGES
  ========================= */

  if (page === "complaint-dashboard") {
    return <ComplaintDashboardPage onNavigate={handleNavigate} />;
  }

  if (page === "raise-complaint") {
    return <RaiseComplaintPage onNavigate={handleNavigate} />;
  }

  if (page === "complaints") {
    return <ComplaintListPage onNavigate={handleNavigate} />;
  }

  if (page === "complaint-details") {
    return (
      <ComplaintDetailsPage
        onNavigate={handleNavigate}
        complaintId={complaintId}
      />
    );
  }

  if (page === "departments") {
    return <DepartmentManagementPage onNavigate={handleNavigate} />;
  }

  if (page === "complaint-tracking") {
    return (
      <ComplaintTrackingPage
        onNavigate={handleNavigate}
        complaintId={complaintId}
      />
    );
  }

  /* =========================
     PHASE 3 - WATER PAGES
  ========================= */

  if (page === "water-dashboard") {
    return <WaterDashboardPage onNavigate={handleNavigate} />;
  }

  if (page === "water-zones") {
    return <WaterZonesPage onNavigate={handleNavigate} />;
  }

  if (page === "water-schedules") {
    return <WaterSchedulesPage onNavigate={handleNavigate} />;
  }

  if (page === "water-tanks") {
    return <WaterTanksPage onNavigate={handleNavigate} />;
  }

  if (page === "water-leaks") {
    return <WaterLeakagePage onNavigate={handleNavigate} />;
  }

  if (page === "water-consumption") {
    return <WaterConsumptionPage onNavigate={handleNavigate} />;
  }

  /* =========================
     DEFAULT
  ========================= */

  return <LandingPage onNavigate={handleNavigate} />;
}

export default App;