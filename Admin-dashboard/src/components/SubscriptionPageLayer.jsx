import { CircularProgress } from "@mui/material";
import axios from "axios";
import { useEffect, useState } from "react";

const SubscriptionPageLayer = () => {
  const [company, setCompany] = useState(null);
  const [history, setHistory] = useState([]);
  const [scanDetails, setScanDetails] = useState({});
  const id = localStorage.getItem("adminId");

  useEffect(() => {
    // const config = {
    //   headers: {
    //     Authorization: `Bearer ${token}`,
    //   },
    // };
    axios
      .get(`${process.env.REACT_APP_BACKEND_URL}/admin/details/${id}`)
      .then((res) => {
        const adminData = res.data.admin;
        setCompany(adminData);
        // setCompanyId(adminData.cid);

        // Now safely use the cid directly here
        axios
          .get(
            `${process.env.REACT_APP_BACKEND_URL}/api/form/getScanCount?companyId=${adminData.cid}`
          )
          .then((res) => {
            setScanDetails(res.data);
          })
          .catch((err) => console.error("Error loading scan count:", err));
      })
      .catch((err) => console.error("Error loading company:", err));

    axios
      .get(`${process.env.REACT_APP_BACKEND_URL}/api/plan/history/${id}`)
      .then((res) => setHistory(res.data.history || []))
      .catch((err) => console.error("Error loading history:", err));
  }, [id]);
  const styles = {
    centered: {
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      height: "100vh",
      flexDirection: "column",
    },
  };
  if (!company)
    return (
      <div style={styles.centered}>
        <CircularProgress />
      </div>
    );

  return (
    <div className="container mt-24">
      <div className="card radius-16 p-24 mb-32">
        <h6 className="mb-16">Company Info</h6>
        <div className="row">
          <div className="col-md-6 mb-12 text-sm">
            <strong>Company Name:</strong> {company.name}
          </div>
          <div className="col-md-6 mb-12 text-sm">
            <strong>Company ID:</strong> {company.cid}
          </div>
          <div className="col-md-6 mb-12 text-sm">
            <strong>Email:</strong> {company.email}
          </div>
          <div className="col-md-6 mb-12 text-sm">
            <strong>Mobile:</strong> +91 {company.cmobile}
          </div>
          <div className="col-md-6 mb-12 text-sm">
            <strong>Plan Type:</strong> {company.plan?.toUpperCase() || "N/A"}
          </div>
          <div className="col-md-6 mb-12 text-sm">
            <strong>Subscription Type:</strong>{" "}
            {company.planCategory?.toUpperCase() || "N/A"}
          </div>
          {company.planCategory !== "pro" && (
            <div className="col-md-6 mb-12 text-sm">
              <strong>Scans Left:</strong>{" "}
              {scanDetails.monthlyScanLimit - (scanDetails.count || 0)}/
              {scanDetails.monthlyScanLimit}
            </div>
          )}
          <div className="col-md-6 mb-12 text-sm">
            <strong>GST Number:</strong> {company.gstn || "N/A"}
          </div>
          <div className="col-md-6 mb-12 text-sm">
            <strong>Status:</strong>{" "}
            <span
              className={`${
                new Date(
                  company.plan === "trial"
                    ? company.trialEndDate || 0
                    : company.licenseExpiryDate || 0
                ).setHours(23, 59, 59, 999) >= new Date()
                  ? "bg-success-focus text-success-main"
                  : "bg-danger-focus text-danger-main"
              } px-24 py-4 rounded-pill fw-medium text-sm`}
            >
              {new Date(
                company.plan === "trial"
                  ? company.trialEndDate || 0
                  : company.licenseExpiryDate || 0
              ).setHours(23, 59, 59, 999) >= new Date()
                ? "Active"
                : "Expired"}
            </span>
          </div>
        </div>
      </div>

      <div className="card radius-16 p-24">
        <h6 className="mb-16">Subscription History</h6>
        {history.length === 0 ? (
          <div className="text-center py-24 text-muted">
            No subscription history available.
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table bordered-table sm-table">
              <thead>
                <tr>
                  <th className="text-center text-sm">License Key</th>
                  <th className="text-center text-sm">Plan Type</th>
                  <th className="text-center text-sm">Subscription Type</th>
                  <th className="text-center text-sm">Start Date</th>
                  <th className="text-center text-sm">End Date</th>
                  <th className="text-center text-sm">Validity</th>
                  <th className="text-center text-sm">Reason</th>
                  <th className="text-center text-sm">Status</th>
                </tr>
              </thead>
              <tbody>
                {history.map((plan, idx) => {
                  const now = new Date();
                  const start = new Date(plan.startDate);
                  const end = new Date(plan.endDate.split("T")[0]);
                  end.setHours(23, 59, 59, 999); // Adjust here

                  let statusClass = "bg-danger-focus text-danger-main";
                  let status = "Expired";

                  if (start <= now && end >= now) {
                    status = "Active";
                    statusClass = "bg-success-focus text-success-main";
                  } else if (start > now) {
                    status = "Upcoming";
                    statusClass = "bg-warning-focus text-warning-main";
                  }

                  return (
                    <tr key={idx}>
                      <td className="text-center text-sm">{plan.licenseKey}</td>
                      <td className="text-center text-sm">
                        {plan.planType?.toUpperCase()}
                      </td>
                      <td className="text-center text-sm">
                        {plan.planCategory?.toUpperCase() || "N/A"}
                      </td>
                      <td className="text-center text-sm">
                        {!isNaN(start)
                          ? start.toLocaleDateString("en-IN")
                          : "-"}
                      </td>
                      <td className="text-center text-sm">
                        {!isNaN(end) ? end.toLocaleDateString("en-IN") : "-"}
                      </td>
                      <td className="text-center text-sm">
                        {plan.validityDays} days
                      </td>
                      <td className="text-center text-sm">
                        {plan.reason || "-"}
                      </td>
                      <td className="text-center text-sm">
                        <span
                          className={`badge px-24 py-6 rounded-pill fw-medium ${statusClass}`}
                        >
                          {status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default SubscriptionPageLayer;
