import { Box, CircularProgress, Paper, Typography, useMediaQuery, useTheme } from "@mui/material";
import axios from "axios";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL;
const MAX_WAIT_TIME = 15 * 60 * 1000; // 15 minutes in milliseconds
const POLL_INTERVAL = 3000; // 3 seconds

const WaitingPage = () => {
  const theme = useTheme();
  const isXs = useMediaQuery(theme.breakpoints.down("sm")); // true on small screens
  const navigate = useNavigate();
  const [status, setStatus] = useState("Pending");

  useEffect(() => {
    let pollInterval = null;
    let waitInterval = null;

    const startPolling = (formId) => {
      const startTime = Date.now();

      const fetchFormData = async () => {
        try {
          const response = await axios.get(
            `${BACKEND_URL}/api/form/getForm/${formId}`
          );
          const form = response.data.form;
          const formStatus = form.status;
          const timeTo = form.timeTo; // e.g., "11:46"
          const formDate = form.date; // e.g., "2025-05-19"

          // Combine date and timeFrom to get the full timestamp
          const visitStartTime = new Date(`${formDate}T${timeTo}`);
          const now = new Date();

          // If visit start time has already passed, redirect to error
          if (now >= visitStartTime && formStatus === "Pending") {
            navigate("/error");
            return;
          }

          setStatus(formStatus);

          if (formStatus === "Approved") {
            setTimeout(() => navigate("/ebadge"), 2000);
          } else if (formStatus === "Rejected") {
            setTimeout(() => navigate("/reject"), 2000);
          }

          // Additional timeout-based fallback
          if (Date.now() - startTime >= MAX_WAIT_TIME) {
            navigate("/error");
          }
        } catch (error) {
          console.error("Error fetching form:", error);
        }
      };

      // initial fetch and then poll
      fetchFormData();
      pollInterval = setInterval(fetchFormData, POLL_INTERVAL);
    };

    // Wait for formId to be available in localStorage (navigate immediately from form)
    const init = () => {
      const existingId = localStorage.getItem("formId");
      if (existingId) {
        setStatus("Pending");
        startPolling(existingId);
        return;
      }

      // Show submitting state while waiting for formId
      setStatus("Submitting");
      const start = Date.now();
      waitInterval = setInterval(() => {
        const id = localStorage.getItem("formId");
        if (id) {
          clearInterval(waitInterval);
          setStatus("Pending");
          startPolling(id);
        } else if (Date.now() - start > 15000) {
          clearInterval(waitInterval);
          // If no formId appears within 15s, send back to start
          navigate("/");
        }
      }, 300);
    };

    init();

    return () => {
      if (pollInterval) clearInterval(pollInterval);
      if (waitInterval) clearInterval(waitInterval);
    };
  }, [navigate]);

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        minHeight: "100vh", // better for mobile with dynamic toolbars
        width: "100%",
        backgroundColor: "#f5f5f5",
        px: { xs: 2, sm: 3 },
        py: { xs: 2, sm: 3 },
      }}
    >
      <Paper
        elevation={6}
        sx={{
          width: "100%",
          maxWidth: 520,
          textAlign: "center",
          borderRadius: { xs: 2, sm: 3 },
          backgroundColor: "white",
          p: { xs: 2.5, sm: 4 },
          boxShadow: { xs: 2, sm: 6 },
        }}
      >
        <Typography
          variant={isXs ? "h5" : "h4"}
          fontWeight="bold"
          gutterBottom
          color={status === "Rejected" ? "error" : "primary"}
        >
          {status === "Approved"
            ? "Approved!"
            : status === "Rejected"
            ? "Request Rejected"
            : "Processing your request..."}
        </Typography>
        <Typography
          variant={isXs ? "body2" : "body1"}
          sx={{ mb: { xs: 2, sm: 3 }, color: "text.secondary" }}
        >
          {status === "Approved"
            ? "Your request has been approved. Redirecting..."
            : status === "Rejected"
            ? "Unfortunately, your request has been rejected. Redirecting..."
            : "Your request has been submitted and is currently under review. Please wait for admin approval. You will be notified once your access is granted."}
        </Typography>
        {status === "Pending" && (
          <Box sx={{ display: "flex", justifyContent: "center" }}>
            <CircularProgress color="info" size={isXs ? 44 : 60} thickness={4} />
          </Box>
        )}
      </Paper>
    </Box>
  );
};

export default WaitingPage;
