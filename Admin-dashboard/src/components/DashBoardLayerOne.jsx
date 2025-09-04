import { Box, Button, Modal, TextField, Typography } from "@mui/material";
import React, { useEffect, useState } from "react";
import SalesStatisticOne from "./child/SalesStatisticOne";
import TotalSubscriberOne from "./child/TotalSubscriberOne";
import UnitCountOne from "./child/UnitCountOne";
import UsersOverviewOne from "./child/UsersOverviewOne";
import RequestPageLayer from "./RequestPageLayer";
import { FaShare, FaDownload } from "react-icons/fa";
import axios from "axios";
import QRCode from "qrcode";
// import HourlyChart from "./child/HourlyChart";

const style = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  width: 400,
  bgcolor: "background.paper",
  boxShadow: 24,
  p: 4,
};

const DashBoardLayerOne = () => {
  const [showModal, setShowModal] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [open, setOpen] = useState(false);
  const [licenseKey, setLicenseKey] = useState("");
  const [visitorURL, setVisitorURL] = useState("");
  const [scanDetails, setScanDetails] = useState({});
  const [planCategory, setPlanCategory] = useState("");

  useEffect(() => {
    const fetchVisitorURL = async () => {
      try {
        const adminId = localStorage.getItem("adminId");
        const response = await axios.get(
          `${process.env.REACT_APP_BACKEND_URL}/admin/visitor-url/${adminId}`
        );

        setVisitorURL(response.data.visitorRegisterURL);
      } catch (error) {
        console.error(
          "Error fetching visitor registration URL:",
          error.response?.data?.error || error.message
        );
        return null;
      }
    };
    fetchVisitorURL();
  }, []);

  useEffect(() => {
    const fetchAdminDetails = async () => {
      try {
        const adminId = localStorage.getItem("adminId");
        const response = await axios.get(
          `${process.env.REACT_APP_BACKEND_URL}/admin/details/${adminId}`
        );
        setPlanCategory(response.data.admin.planCategory);
      } catch (error) {
        console.error(
          "Error fetching admin details",
          error.response?.data?.error || error.message
        );
      }
    };
    fetchAdminDetails();
  }, []);

  useEffect(() => {
    const checkLicenseStatus = async () => {
      try {
        const response = await fetch(
          `${process.env.REACT_APP_BACKEND_URL}/admin/license-status`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${localStorage.getItem("adminToken")}`,
            },
          }
        );

        const data = await response.json();

        if (data.isTrial === true && data.alertMessage != null) {
          setShowModal(true);
          setAlertMessage(data.alertMessage);
        } else if (
          data.isTrial === false &&
          data.isExpired === true &&
          data.alertMessage != null
        ) {
          setOpen(true);
          setAlertMessage(data.alertMessage);
        } else if (
          data.isTrial === false &&
          data.isExpired === false &&
          data.alertMessage != null
        ) {
          setShowModal(true);
          setAlertMessage(data.alertMessage);
        }
      } catch (error) {
        console.error("Error checking license status:", error);
      }
    };

    checkLicenseStatus();
  }, []);

  const handleActivate = async () => {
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
      setLicenseKey("");
      // eslint-disable-next-line no-undef
      // checkLicenseStatus();
      alert("Thank you for purchasing the app!");
      window.location.reload();
    } else {
      alert(data.message);
    }
  };

  useEffect(() => {
    const getScanCount = async () => {
      try {
        const companyId = localStorage.getItem("companyId");

        const response = await axios.get(
          `${process.env.REACT_APP_BACKEND_URL}/api/form/getScanCount?companyId=${companyId}`
        );
        setScanDetails(response.data);
      } catch (error) {
        console.error("Error fetching scan count", error);
      }
    };
    getScanCount();
  }, []);
  const handleDownload = async () => {
    try {
      const dataUrl = await QRCode.toDataURL(visitorURL);
      const link = document.createElement("a");
      link.href = dataUrl;
      link.download = "visitor-qr.png";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error("QR Code download error:", err);
    }
  };

  return (
    <>
      <div className="relative">
        {showModal && (
          <div
            className="p-6 rounded-lg shadow-2xl text-center w-full max-w-md relative "
            style={{
              backgroundColor: "#FFBBBB",
              borderRadius: "10px",
              marginBottom: "20px",
              display: "block",
            }}
          >
            <button
              style={{
                float: "right",
                marginRight: "10px",
              }}
              onClick={() => setShowModal(false)}
              className="absolute top-3 right-3 text-red-700 hover:text-red-900 text-xl font-bold "
            >
              ✖
            </button>
            <h2 className="text-2xl font-bold text-gray-800 mt-4 mb-4">
              🔒 Warning Message
            </h2>
            <p className="text-red-600 text-md mt-4 mb-4">{alertMessage}</p>
          </div>
        )}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "20px",
            justifyContent: "space-between",
            alignItems: "flex-start",
            marginBottom: "20px",
          }}
        >
          {/* Visitor Registration Form Section */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              fontSize: "16px",
              background: "#e0f2fe",
              padding: "12px 20px",
              borderRadius: "10px",
              boxShadow: "0 4px 12px rgba(0, 0, 0, 0.05)",
              // flexGrow: 1,
              minWidth: "250px",
            }}
          >
            <a
              href={visitorURL}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                color: "#0284c7",
                textDecoration: "none",
                fontWeight: "600",
                fontSize: "14px",
                wordBreak: "break-word",
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.textDecoration = "underline")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.textDecoration = "none")
              }
            >
              Visitor Registration Form
            </a>

            <FaShare
              style={{
                cursor: "pointer",
                color: "#0284c7",
                fontSize: "24px",
                padding: "4px",
                borderRadius: "4px",
                transition: "all 0.2s ease",
              }}
              title="Copy to clipboard"
              onClick={() => {
                navigator.clipboard.writeText(visitorURL);
                alert("Visitor URL copied to clipboard");
              }}
              onMouseEnter={(e) => (e.currentTarget.style.color = "#0369a1")}
              onMouseLeave={(e) => (e.currentTarget.style.color = "#0284c7")}
            />
            <FaDownload
              style={{
                cursor: "pointer",
                color: "#0284c7",
                fontSize: "24px",
                padding: "4px",
                borderRadius: "4px",
                transition: "all 0.2s ease",
              }}
              title="Download the QR Code"
              onClick={handleDownload}
            />
          </div>

          {/* Monthly Scan Count Section */}
          {planCategory !== "pro" && (
            <div
              style={{
                fontSize: "14px",
                color: "#334155",
                backgroundColor: "#f8fafc",
                padding: "10px 14px",
                borderRadius: "8px",
                minWidth: "180px",
                flexShrink: 0,
                whiteSpace: "nowrap",
                boxShadow: "0 4px 12px rgba(0, 0, 0, 0.05)",
              }}
            >
              📊 Monthly Scans: <strong>{scanDetails.monthlyScanLimit}</strong>{" "}
              total —{" "}
              <strong style={{ color: "green" }}>
                {scanDetails.monthlyScanLimit - scanDetails.count}
              </strong>{" "}
              left
            </div>
          )}
        </div>

        <div>
          <Modal
            open={open}
            aria-labelledby="modal-modal-title"
            aria-describedby="modal-modal-description"
          >
            <Box sx={style}>
              <Typography id="modal-modal-title" variant="h6" component="h5">
                🔒 Access Blocked
              </Typography>
              <Typography id="modal-modal-description" sx={{ mt: 2 }}>
                {alertMessage}
              </Typography>
              <TextField
                variant="outlined"
                label="License Key"
                value={licenseKey}
                onChange={(e) => setLicenseKey(e.target.value)}
                fullWidth
                className="mt-20"
              />
              <Button
                variant="contained"
                color="primary"
                onClick={handleActivate}
                sx={{ mt: 2, width: "100%" }}
              >
                Activate License
              </Button>
            </Box>
          </Modal>
        </div>
        {/* UnitCountOne */}
        <UnitCountOne />
        {/* Payment History */}
        <RequestPageLayer />
        <section className="row gy-4 mt-1">
          <div className="col-lg-6 col-12">
            <TotalSubscriberOne />
          </div>
          {/* TotalSubscriberOne */}

          <div className="col-lg-6 col-12 d-none d-sm-block">
            <UsersOverviewOne />
          </div>
          {/* SalesStatisticOne */}
          <div className="col-12">
            <SalesStatisticOne />
          </div>
          {/* UsersOverviewOne */}

          {/* Hourly Chart */}
          {/* <HourlyChart/> */}
        </section>
      </div>
    </>
  );
};

export default DashBoardLayerOne;
