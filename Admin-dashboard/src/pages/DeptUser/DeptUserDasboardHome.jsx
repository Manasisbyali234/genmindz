import React, { useEffect, useState } from "react";
import DeptUserDashboardLayout from "../../masterLayout/DeptUserDashboardLayout";
import NewRequestPageLayer from "../../components/DeptUserLayer/NewRequestPageLayer";
import { Box, Button, Modal, Typography } from "@mui/material";

const style = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  width: 400,
  bgcolor: "background.paper",
  boxShadow: 24,
  p: 4,
  zIndex: 2000, // 🔥 force it to be on top
};
const DeptUserDasboardHome = () => {
  const [alertMessage, setAlertMessage] = useState("");
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const checkLicenseStatus = async () => {
      try {
        const response = await fetch(
          `${process.env.REACT_APP_BACKEND_URL}/admin/license-status`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${localStorage.getItem("deptUserToken")}`,
            },
          }
        );

        const data = await response.json();
        if (
          data.isTrial === false &&
          data.isExpired === true &&
          data.alertMessage != null
        ) {
          setOpen(true);
          setAlertMessage(data.alertMessage);
        }
      } catch (error) {
        console.error("Error checking license status:", error);
      }
    };

    checkLicenseStatus();
  }, []);
  return (
    <>
      <DeptUserDashboardLayout>
        <Modal
          open={open}
          container={document.body}
          disablePortal={false}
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

            <Button
              variant="contained"
              color="primary"
              // onClick={handleActivate}
              sx={{ mt: 2, width: "100%" }}
            >
              Contact Admin
            </Button>
          </Box>
        </Modal>
        <NewRequestPageLayer />
      </DeptUserDashboardLayout>
    </>
  );
};

export default DeptUserDasboardHome;
