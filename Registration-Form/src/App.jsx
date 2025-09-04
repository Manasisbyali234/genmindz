import "./App.css";
import { Route, Routes, BrowserRouter } from "react-router-dom";
import WaitingPage from "./Pages/WaitingPage";
import ErrorPage from "./Pages/ErrorPage";
import RejectPage from "./Pages/RejectPage";
import QRBadge from "./Pages/QRbadge";
// import Register from "./Pages/Register";
import Terms from "./Pages/Terms";
import VisitorPass from "./Pages/VisitorPass";
import Test from "./Pages/Test";

function App() {
  return (
    <>
      <BrowserRouter>
        <Routes>
          {/* <Route path="/:companyId" element={<Register />} /> */}
          <Route path="/:companyId" element={<Test />} />
          <Route path="/waiting" element={<WaitingPage />} />
          <Route path="/ebadge" element={<QRBadge />} />
          <Route
            path="/visitor-confirmation/:visitorId"
            element={<VisitorPass />}
          />
          <Route path="/error" element={<ErrorPage />} />
          <Route path="/reject" element={<RejectPage />} />
          <Route path="/terms" element={<Terms />} />
        </Routes>
      </BrowserRouter>
    </>
  );
}

export default App;
