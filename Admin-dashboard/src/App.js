import { useEffect, useState } from "react";
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useNavigate,
} from "react-router-dom";
import RouteScrollToTop from "./helper/RouteScrollToTop";
import ProtectedRoute from "./ProtectedRoute";

// 🏢 Pages (Import Only Once)
import ErrorPage from "./pages/ErrorPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import HomePageOne from "./pages/HomePageOne";
import ResetPasswordPage from "./pages/ResetPasswordPageAdmin";
import ResetPasswordPageUser from "./pages/ResetPasswordPageUser";
import SignInPage from "./pages/SignInPage";

// 📌 Admin Pages
import AddUserPage from "./pages/AddUserPage";
import AllUserListPage from "./pages/AllUserListPage";
import DepartmentPage from "./pages/DepartmentPage";
import DeptUserPage from "./pages/DeptUserPage";
import RegisteredUserPage from "./pages/RegisteredUserPage";
import ScannedUserPage from "./pages/ScannedUserPage";
import ScanPageAdmin from "./pages/ScanPageAdmin";
import ScanUserListAdmin from "./pages/ScanUserListAdmin";
import SecurityPage from "./pages/SecurityPage";
import ViewProfilePage from "./pages/ViewProfilePage";

// 📌 Security & Dept User Pages
import DeptUserDasboardHomePage from "./pages/DeptUser/DeptUserDasboardHome";
import UserDashboardHomePage from "./pages/UserDashboardHome";

// 📌 Profile & Utility Pages
import useAutoLogout from "./hook/useAutoLogout.js";
import ScannedUserList from "./pages/ScannedUserList";
import ScanningPage from "./pages/ScanningPage";
import ScanPage from "./pages/ScanPage";
import TermsPolicy from "./components/TermsPolicy.jsx";
import PrivacyPolicy from "./components/PrivacyPolicy.jsx";
import DeptScannedUserPage from "./pages/DeptUser/DeptScannedUserPage.jsx";
import HelpSupportPage from "./pages/HelpSupportPage.jsx";
import SubscriptionPage from "./pages/SubscriptionPage.jsx";
import ScanningPageSecurity from "./pages/ScanningPageSecurity.jsx";
import LocationPage from "./pages/LocationPage.jsx";
import InvitationPage from "./pages/DeptUser/InvitationPage.jsx";

// 📌 Block Modal Component
const BlockModal = ({ alertMessage }) => {
  const [licenseKey, setLicenseKey] = useState("");

  const licenseKeyPattern =
    /^[A-Z0-9]{5}-[A-Z0-9]{5}-[A-Z0-9]{5}-[A-Z0-9]{5}-[A-Z0-9]{5}$/;

  const handleActivate = async () => {
    if (!licenseKeyPattern.test(licenseKey)) {
      alert("Please enter a valid license key.");
      return;
    }
    const response = await fetch(
      `${process.env.REACT_APP_BACKEND_URL}/admin/activate-license`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("adminToken")}`,
        },
        body: JSON.stringify({ licenseKey }),
      }
    );

    const data = await response.json();
    if (data.success) {
      // eslint-disable-next-line no-undef
      // checkLicenseStatus();
      alert("Thank you for purchasing the app!");
      setLicenseKey("");
      window.location.reload();
    } else {
      alert(data.message);
    }
  };

  return (
    <div
      className="fixed inset-0 bg-dark-3 bg-opacity-50 flex justify-center items-center z-50 backdrop-blur-sm"
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height: "100vh",
      }}
    >
      <div
        className="bg-gradient-end-1  rounded-2xl shadow-xl text-center w-full max-w-md relative"
        style={{
          height: "350px",
          padding: "75px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: "15px",
          borderRadius: "15px",
        }}
      >
        <h2 className="text-2xl font-bold text-gray-800 mb-4">
          🔒 Access Blocked
        </h2>
        <p className="text-red-600 text-lg font-medium mb-6">{alertMessage}</p>

        <input
          type="text"
          placeholder=" XXXXX-XXXXX-XXXXX-XXXXX-XXXXX"
          value={licenseKey}
          onChange={(e) => setLicenseKey(e.target.value)}
          className={`w-full px-4 py-4 border rounded-lg focus:outline-none focus:ring-2 transition `}
        />

        <button
          onClick={handleActivate}
          className="w-full mt-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-4 rounded-lg transition shadow-lg text-black"
        >
          🔑 Activate
        </button>
      </div>
    </div>
  );
};

// 🔥 Define Routes in an Array (Easier to Modify)
const routes = [
  { path: "/", element: <HomePageOne />, role: "admin" },
  { path: "/sign-in", element: <SignInPage /> },
  { path: "/forgot-password", element: <ForgotPasswordPage /> },
  { path: "/reset-password/:token", element: <ResetPasswordPage /> },
  { path: "/reset-password-user/:token", element: <ResetPasswordPageUser /> },
  { path: "/terms", element: <TermsPolicy /> },
  { path: "/privacy", element: <PrivacyPolicy /> },

  // Admin Routes
  { path: "/add-user", element: <AddUserPage />, role: "admin" },
  { path: "/all-users-list", element: <AllUserListPage />, role: "admin" },
  {
    path: "/scanned-users-list-admin",
    element: <ScanUserListAdmin />,
    role: "admin",
  },
  { path: "/scanned-user", element: <ScannedUserPage />, role: "admin" },
  { path: "/reg-user", element: <RegisteredUserPage />, role: "admin" },
  { path: "/scan-admin", element: <ScanPageAdmin />, role: "admin" },
  { path: "/security-user", element: <SecurityPage />, role: "admin" },
  { path: "/departments", element: <DepartmentPage />, role: "admin" },
  { path: "/dept-user", element: <DeptUserPage />, role: "admin" },
  { path: "/view-profile", element: <ViewProfilePage />, role: "admin" },
  { path: "/help-support", element: <HelpSupportPage />, role: "admin" },
  { path: "/subscription", element: <SubscriptionPage />, role: "admin" },
  { path: "/scan-page", element: <ScanningPage />, role: "admin" },
  { path: "/locations", element: <LocationPage />, role: "admin" },

  // Security & Department User Routes
  {
    path: "/userDashboard",
    element: <UserDashboardHomePage />,
    role: "security",
  },
  {
    path: "/scanned-users-list",
    element: <ScannedUserList />,
    role: "security",
  },
  { path: "/scan", element: <ScanPage />, role: "security" },
  {
    path: "/scan-page-security",
    element: <ScanningPageSecurity />,
    role: "security",
  },
  {
    path: "/deptUserDashboard",
    element: <DeptUserDasboardHomePage />,
    role: "Dept_User",
  },
  {
    path: "/scanned-users-list-dept",
    element: <DeptScannedUserPage />,
    role: "Dept_User",
  },
  {
    path: "/invitation",
    element: <InvitationPage />,
    role: "Dept_User",
  },

  // Catch-All 404 Page
  { path: "*", element: <ErrorPage /> },
];

function AppContent() {
  const [showBlockModal, setShowBlockModal] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const navigate = useNavigate();
  useAutoLogout(navigate);

  const checkLicenseStatus = async () => {
    try {
      const token =
        localStorage.getItem("adminToken") ||
        localStorage.getItem("userToken") ||
        localStorage.getItem("deptUserToken");

      if (!token) return;
      const response = await fetch(
        `${process.env.REACT_APP_BACKEND_URL}/admin/license-status`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (data.isExpired) {
        setShowBlockModal(true);
        setAlertMessage(data.alertMessage);
      }
    } catch (error) {
      console.error("Error fetching license status:", error);
    }
  };

  useEffect(() => {
    checkLicenseStatus();
  }, []);
  return (
    <>
      <RouteScrollToTop />
      {showBlockModal && <BlockModal alertMessage={alertMessage} />}
      <Routes>
        {!showBlockModal &&
          routes.map(({ path, element, role }) =>
            role ? (
              <Route
                key={path}
                exact
                path={path}
                element={<ProtectedRoute element={element} role={role} />}
              />
            ) : (
              <Route key={path} exact path={path} element={element} />
            )
          )}
        <Route path="/" element={<Navigate to="/sign-in" replace />} />
      </Routes>
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;
