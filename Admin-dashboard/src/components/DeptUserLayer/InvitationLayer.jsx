import axios from "axios";
import React, { useEffect, useState } from "react";
import QRCode from "qrcode";
import { FaDownload, FaShare } from "react-icons/fa";

const InvitationLayer = () => {
  const [visitorURL, setVisitorURL] = useState("");
  const [qrImage, setQrImage] = useState("");

  const fetchVisitorURL = async (adminId) => {
    try {
      const response = await axios.get(
        `${process.env.REACT_APP_BACKEND_URL}/admin/visitor-url/${adminId}`
      );

      setVisitorURL(response.data.visitorRegisterURL);

      if (response.data.visitorRegisterURL) {
        const qr = await QRCode.toDataURL(response.data.visitorRegisterURL);
        setQrImage(qr);
      }
    } catch (error) {
      console.error(
        "Error fetching visitor registration URL:",
        error.response?.data?.error || error.message
      );
    }
  };

  useEffect(() => {
    const getCompanyDetails = async () => {
      try {
        const companyId = localStorage.getItem("companyId");
        const response = await axios.get(
          `${process.env.REACT_APP_BACKEND_URL}/admin/${companyId}`
        );

        const adminId = response.data?.adminId;

        if (adminId) {
          fetchVisitorURL(adminId);
        } else {
          console.warn("Admin ID not found in company details.");
        }
      } catch (error) {
        console.error("Error fetching company details:", error);
      }
    };

    getCompanyDetails();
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
      <div
        style={{
          maxWidth: "500px",
          margin: "20px auto",
          background: "#ffffff",
          borderRadius: "12px",
          boxShadow: "0 4px 20px rgba(0, 0, 0, 0.1)",
          padding: "24px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <h3
          style={{
            color: "#0284c7",
            marginBottom: "16px",
            fontWeight: 700,
            fontSize: "20px",
          }}
        >
          Visitor Registration
        </h3>

        {qrImage && (
          <img
            src={qrImage}
            alt="Visitor QR Code"
            style={{
              width: "180px",
              height: "180px",
              marginBottom: "16px",
              borderRadius: "8px",
            }}
          />
        )}

        <a
          href={visitorURL}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: "inline-block",
            textAlign: "center",
            color: "#0284c7",
            fontSize: "16px",
            fontWeight: "bold",
            textDecoration: "none",
            padding: "10px 16px",
            borderRadius: "6px",
            background: "#e0f2fe",
            transition: "all 0.3s ease",
            width: "100%",
            marginBottom: "16px",
          }}
          onMouseEnter={(e) => (e.currentTarget.style.background = "#bae6fd")}
          onMouseLeave={(e) => (e.currentTarget.style.background = "#e0f2fe")}
        >
          Open Visitor Form
        </a>

        <div
          style={{
            display: "flex",
            justifyContent: "center",
            gap: "20px",
          }}
        >
          <FaShare
            style={{
              cursor: "pointer",
              color: "#0284c7",
              fontSize: "28px",
              transition: "color 0.2s ease",
            }}
            title="Copy link to clipboard"
            onClick={() => {
              navigator.clipboard.writeText(visitorURL);
              alert("Visitor URL copied to clipboard!");
            }}
            onMouseEnter={(e) => (e.currentTarget.style.color = "#0369a1")}
            onMouseLeave={(e) => (e.currentTarget.style.color = "#0284c7")}
          />

          <FaDownload
            style={{
              cursor: "pointer",
              color: "#0284c7",
              fontSize: "28px",
              transition: "color 0.2s ease",
            }}
            title="Download QR Code"
            onClick={handleDownload}
            onMouseEnter={(e) => (e.currentTarget.style.color = "#0369a1")}
            onMouseLeave={(e) => (e.currentTarget.style.color = "#0284c7")}
          />
        </div>
      </div>
    </>
  );
};

export default InvitationLayer;
