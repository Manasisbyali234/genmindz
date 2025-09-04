import ArrowBackIcon from "@mui/icons-material/ArrowBack";
// import { Html5QrcodeScanner } from "html5-qrcode";
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Snackbar,
  TextField,
  Typography,
} from "@mui/material";
import axios from "axios";
import { Html5Qrcode } from 'html5-qrcode';
import { jwtDecode } from "jwt-decode";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const ScanningPageLayer = () => {
  const navigate = useNavigate();
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [open, setOpen] = useState(false);
  const [openConfirmDialog, setOpenConfirmDialog] = useState(false);
  const [barcodeToConfirm, setBarcodeToConfirm] = useState("");
  const [userDetails, setUserDetails] = useState({});
  const [showModal, setShowModal] = useState(false);
  const [openDialougeModal, setOpenDialougeModal] = useState(false);
  const [showOntimeModal, setShowOntimeModal] = useState(false);

  const [remarkModal, setRemarkModal] = useState(false);
  const [remark, setRemark] = useState("");
  const [customRemark, setCustomRemark] = useState("");

  const formatTime = (timeString) => {
    if (!timeString) return "N/A";
    const [hours, minutes] = timeString.split(":").map(Number);
    const date = new Date();
    date.setHours(hours, minutes, 0);
    return date.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  const handleSubmitRemark = () => {
    const finalRemark = remark === "Other" ? customRemark.trim() : remark;
    handleSecurityApproval(true, userDetails.barcodeId, finalRemark);
    setRemarkModal(false);
    setOpenDialougeModal(false); // Close main modal after approval
  };
  // API call function to send the barcode ID
  const handleScan = async (barcodeId) => {
    try {
      const checkResponse = await axios.get(
        `${process.env.REACT_APP_BACKEND_URL}/api/form/check-scan?barcodeId=${barcodeId}`
      );

      if (checkResponse.data.alreadyScanned) {
        setBarcodeToConfirm(barcodeId);
        setOpenConfirmDialog(true);
        return;
      }

      processScan(barcodeId);
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message || "Failed to connect to the server."
      );
      setOpen(true);
      setTimeout(() => {
        navigate(-1);
      }, 4000);
    }
  };

  // Function to process scan after confirmation
  const processScan = async (barcodeId) => {
    try {
      const token = localStorage.getItem("adminToken");
      const decoded = jwtDecode(token);
      const role = decoded.role;
      const response = await axios.post(
        `${process.env.REACT_APP_BACKEND_URL}/api/form/scan?barcodeId=${barcodeId}`,
        { scannedBy: role },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (response.data.earlyScan === true) {
        setUserDetails(response.data.userDetails);
        setShowModal(true);
      } else if (response.data.lateScan === true) {
        setUserDetails(response.data.userDetails);
        setOpenDialougeModal(true);
      } else if (response.data.onTimeScan === true) {
        console.log("✅ On-time scan modal should show now");
        setUserDetails(response.data.userDetails);
        setShowOntimeModal(true);
      } else {
        // setErrorMessage(response.data.message || "An error occurred.");
        setSuccessMessage("Scan Successful!");
        setOpen(true);
        setTimeout(() => {
          navigate(-1);
        }, 1000);
      }
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message || "Failed to connect to the server."
      );
      setOpen(true);
      setTimeout(() => {
        navigate(-1);
      }, 4000);
    }
  };

  const handleSecurityApproval = async (approved, barcodeId, remark) => {
    if (approved) {
      const token = localStorage.getItem("adminToken");
      const decoded = jwtDecode(token);
      const role = decoded.role;
      const response = await axios.post(
        `${process.env.REACT_APP_BACKEND_URL}/api/form/scan?barcodeId=${barcodeId}`,
        { securityApproval: true, remark, scannedBy: role },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      if (response.status === 200) {
        setSuccessMessage("Entry time overridden!");
        setOpen(true);
        setTimeout(() => {
          navigate(-1);
        }, 1000);
      }
    } else {
      setErrorMessage("Entry denied. Please try again later.");
    }
    setShowModal(false);
  };

  // useEffect(() => {
  //   let scanner = new Html5QrcodeScanner("reader", {
  //     fps: 10,
  //     qrbox: { width: 300, height: 300 },
  //   });

  //   scanner.render(
  //     (decodedText) => {
  //       handleScan(decodedText);
  //       scanner.clear().catch(console.error);
  //     },
  //     (errorMessage) => {
  //       console.log("⚠️ QR Code Error:", errorMessage);
  //     }
  //   );

  //   return () => {
  //     scanner?.clear().catch(console.error);
  //   };
  // }, [navigate]);

  //  useEffect(() => {
  //   const html5QrCode = new Html5Qrcode("reader");

  //   // Start scanning on mount
  //   Html5Qrcode.getCameras().then((devices) => {
  //     if (devices && devices.length) {
  //       const cameraId = devices[0].id; // default: rear camera

  //       html5QrCode
  //         .start(
  //           cameraId,
  //           {
  //             fps: 10,
  //             qrbox: { width: 250, height: 250 },
  //             aspectRatio: 1.0,
  //           },
  //           (decodedText) => {
  //             handleScan(decodedText);
  //             html5QrCode.stop().then(() => {
  //               html5QrCode.clear();
  //             });
  //           },
  //           (errorMessage) => {
  //             console.warn("QR Scan Error:", errorMessage);
  //           }
  //         )
  //         .catch((err) => {
  //           console.error("Camera start failed:", err);
  //         });
  //     }
  //   });

  //   // return () => {
  //   //   html5QrCode
  //   //     .stop()
  //   //     .then(() => html5QrCode.clear())
  //   //     .catch((err) => console.log("Stop error", err));
  //   // };
  // }, [navigate]);

  useEffect(() => {
  const html5QrCode = new Html5Qrcode("reader");

  Html5Qrcode.getCameras().then((devices) => {
    if (!devices || devices.length === 0) {
      console.error("No cameras found");
      return;
    }

    // Prefer back camera
    const backCamera = devices.find(
      (device) =>
        device.label.toLowerCase().includes("back") ||
        device.label.toLowerCase().includes("rear") ||
        device.label.toLowerCase().includes("environment")
    );

    const cameraId = backCamera ? backCamera.id : devices[0].id;

    html5QrCode
      .start(
        cameraId,
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
          aspectRatio: 1.0,
        },
        (decodedText) => {
          handleScan(decodedText);
          html5QrCode.stop().then(() => {
            html5QrCode.clear();
          });
        },
        (errorMessage) => {
          console.warn("QR Scan Error:", errorMessage);
        }
      )
      .catch((err) => {
        console.error("Camera start failed:", err);
      });
  });

  // Optional clean-up (if you want unmount handling)
  // return () => {
  //   html5QrCode.stop().then(() => html5QrCode.clear()).catch(console.error);
  // };
}, [navigate]);


  return (
    <div
      style={{
        position: "relative",
        width: "100vw",
        height: "100vh",
        backgroundColor: "black",
      }}
    >
      {/* Back Button */}
      <button
        onClick={() => {
          window.history.length > 1 ? navigate(-1) : navigate("/scan");
        }}
        style={{
          position: "absolute",
          top: "20px",
          left: "20px",
          background: "rgba(255, 255, 255, 0.2)",
          border: "none",
          borderRadius: "50%",
          width: "40px",
          height: "40px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: "pointer",
          color: "white",
          zIndex: 1000,
        }}
      >
        <ArrowBackIcon fontSize="large" />
      </button>

      {/* Scanner Box */}
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
        }}
      >
        <div id="reader" style={{ width: "100%" }}></div>
      </div>

      {/* Snackbar Alert for Success/Error Messages */}
      <Snackbar
        open={open}
        autoHideDuration={4000}
        onClose={() => setOpen(false)}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert
          onClose={() => setOpen(false)}
          severity={errorMessage ? "error" : "success"}
          sx={{ width: "100%" }}
        >
          {errorMessage || successMessage}
        </Alert>
      </Snackbar>

      {/* Confirmation Dialog */}
      <Dialog
        open={openConfirmDialog}
        onClose={() => setOpenConfirmDialog(false)}
      >
        <DialogTitle>Confirm Exit Time</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Do you want to update the exit time?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => {
              setOpenConfirmDialog(false);
              navigate(-1);
            }}
            color="secondary"
          >
            Cancel
          </Button>
          <Button
            onClick={() => {
              setOpenConfirmDialog(false);
              processScan(barcodeToConfirm);
            }}
            color="primary"
            autoFocus
          >
            Confirm
          </Button>
        </DialogActions>
      </Dialog>

      {/* Accept & Reject Dialog For On Time Entry */}
      <Dialog
        open={showOntimeModal}
        onClose={() => setShowOntimeModal(false)}
        PaperProps={{
          sx: {
            width: {
              xs: "90%", // for mobile screens (extra small devices)
              sm: "500px", // for tablets and up (small devices and bigger)
            },
            borderRadius: 2,
            // p: 2, // optional padding inside dialog
          },
        }}
      >
        <Typography
          style={{
            textAlign: "center",
            padding: "15px",
            fontWeight: "bold",
            fontSize: "24px", // <<-- smaller size
          }}
        >
          User Details
        </Typography>
        <DialogContent
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
          }}
        >
          {/* Profile Photo */}
          <img
            src={userDetails?.photo}
            alt="Profile"
            style={{
              width: "100px",
              height: "100px",
              borderRadius: "50%",
              marginBottom: "10px",
            }}
          />

          {/* Name and Email */}
          <DialogContentText>
            <strong>Name:</strong> {userDetails?.name}
          </DialogContentText>
          <DialogContentText>
            <strong>Person To Meet:</strong> {userDetails?.personToMeet?.name || userDetails?.personToMeet || "N/A"}
          </DialogContentText>
          <DialogContentText>
            <strong>Date:</strong> {userDetails?.date}
          </DialogContentText>
          <DialogContentText>
            <strong>Timings:</strong> {formatTime(userDetails?.timeFrom)} -{" "}
            {formatTime(userDetails?.timeTo)}
          </DialogContentText>
          <DialogContentText>
            <strong>Current Time:</strong> {new Date().toLocaleTimeString()}
          </DialogContentText>
          <DialogContentText>
            <strong>Govt ID:</strong>{" "}
            {userDetails?.file ? (
              <a
                href={userDetails.file}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button
                  color="primary"
                  onClick={() => window.open(userDetails.file, "_blank")}
                >
                  View Document
                </Button>
              </a>
            ) : (
              "No file uploaded"
            )}
          </DialogContentText>

          {/* Approve and Reject Buttons */}
          <div
            style={{
              marginTop: "20px",
              display: "flex",
              justifyContent: "center",
              gap: "20px",
            }}
          >
            <Button
              variant="contained"
              color="success"
              onClick={() =>
                handleSecurityApproval(true, userDetails.barcodeId)
              }
            >
              Approve
            </Button>
            <Button
              variant="contained"
              color="error"
              onClick={() => {
                handleSecurityApproval(false);
              }}
            >
              Reject
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Accept & Reject Dialog */}
      <Dialog
        open={showModal}
        onClose={() => setShowModal(false)}
        PaperProps={{
          sx: {
            width: {
              xs: "90%", // for mobile screens (extra small devices)
              sm: "500px", // for tablets and up (small devices and bigger)
            },
            borderRadius: 2,
            // p: 2, // optional padding inside dialog
          },
        }}
      >
        <Typography
          style={{
            textAlign: "center",
            padding: "15px",
            fontWeight: "bold",
            fontSize: "24px", // <<-- smaller size
          }}
        >
          Pre Entry Request
        </Typography>
        <DialogContent
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
          }}
        >
          {/* Profile Photo */}
          <img
            src={userDetails?.photo}
            alt="Profile"
            style={{
              width: "100px",
              height: "100px",
              borderRadius: "50%",
              marginBottom: "10px",
            }}
          />

          {/* Name and Email */}
          <DialogContentText>
            <strong>Name:</strong> {userDetails?.name}
          </DialogContentText>
          <DialogContentText>
            <strong>Person To Meet:</strong> {userDetails?.personToMeet?.name || userDetails?.personToMeet || "N/A"}
          </DialogContentText>
          <DialogContentText>
            <strong>Date:</strong> {userDetails?.date}
          </DialogContentText>
          <DialogContentText>
            <strong>Timings:</strong> {formatTime(userDetails?.timeFrom)} -{" "}
            {formatTime(userDetails?.timeTo)}
          </DialogContentText>
          <DialogContentText>
            <strong>Current Time:</strong> {new Date().toLocaleTimeString()}
          </DialogContentText>
          <DialogContentText>
            <strong>Govt ID:</strong>{" "}
            {userDetails?.file ? (
              <a
                href={userDetails.file}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button
                  color="primary"
                  onClick={() => window.open(userDetails.file, "_blank")}
                >
                  View Document
                </Button>
              </a>
            ) : (
              "No file uploaded"
            )}
          </DialogContentText>

          {/* Approve and Reject Buttons */}
          <div
            style={{
              marginTop: "20px",
              display: "flex",
              justifyContent: "center",
              gap: "20px",
            }}
          >
            <Button
              variant="contained"
              color="success"
              onClick={() =>
                handleSecurityApproval(true, userDetails.barcodeId)
              }
            >
              Approve
            </Button>
            <Button
              variant="contained"
              color="error"
              onClick={() => {
                handleSecurityApproval(false);
                navigate(-1);
              }}
            >
              Reject
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Accept & Reject Dialog For POst entry */}
      <Dialog
        open={openDialougeModal}
        onClose={() => setOpenDialougeModal(false)}
        PaperProps={{
          sx: {
            width: {
              xs: "90%", // for mobile screens (extra small devices)
              sm: "500px", // for tablets and up (small devices and bigger)
            },
            borderRadius: 2,
            // p: 2, // optional padding inside dialog
          },
        }}
      >
        <Typography
          style={{
            textAlign: "center",
            padding: "15px",
            fontWeight: "bold",
            fontSize: "24px", // <<-- smaller size
          }}
        >
          Post Entry Request
        </Typography>

        <DialogContent
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
          }}
        >
          {/* Profile Photo */}
          <img
            src={userDetails?.photo}
            alt="Profile"
            style={{
              width: "100px",
              height: "100px",
              borderRadius: "50%",
              marginBottom: "10px",
            }}
          />

          {/* Name and Email */}
          <DialogContentText>
            <strong>Name:</strong> {userDetails?.name}
          </DialogContentText>
          <DialogContentText>
            <strong>Person To Meet:</strong> {userDetails?.personToMeet?.name || userDetails?.personToMeet || "N/A"}
          </DialogContentText>
          <DialogContentText>
            <strong>Date:</strong> {userDetails?.date}
          </DialogContentText>
          <DialogContentText>
            <strong>Timings:</strong> {formatTime(userDetails?.timeFrom)} -{" "}
            {formatTime(userDetails?.timeTo)}
          </DialogContentText>
          <DialogContentText>
            <strong>Current Time:</strong> {new Date().toLocaleTimeString()}
          </DialogContentText>
          <DialogContentText>
            <strong>Govt ID:</strong>{" "}
            {userDetails?.file ? (
              <a
                href={userDetails.file}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button
                  color="primary"
                  onClick={() => window.open(userDetails.file, "_blank")}
                >
                  View Document
                </Button>
              </a>
            ) : (
              "No file uploaded"
            )}
          </DialogContentText>

          {/* Approve and Reject Buttons */}
          <div
            style={{
              marginTop: "20px",
              display: "flex",
              justifyContent: "center",
              gap: "20px",
            }}
          >
            <Button
              variant="contained"
              color="success"
              // onClick={() =>
              //   handleSecurityApproval(true, userDetails.barcodeId)
              // }
              onClick={() => setRemarkModal(true)}
            >
              Approve
            </Button>
            <Button
              variant="contained"
              color="error"
              onClick={() => {
                handleSecurityApproval(false);
                navigate(-1);
              }}
            >
              Reject
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Remark for Post Entry */}
      <Dialog
        open={remarkModal}
        onClose={() => setRemarkModal(false)}
        PaperProps={{
          sx: {
            width: {
              xs: "90%",
              sm: "500px",
            },
            borderRadius: 2,
          },
        }}
      >
        <Typography
          style={{
            textAlign: "center",
            padding: "15px",
            fontWeight: "bold",
            fontSize: "24px", // <<-- smaller size
          }}
        >
          Remark On Late Entry
        </Typography>

        <DialogContent>
          <Box sx={{ mt: 2 }}>
            <Autocomplete
              value={remark}
              onChange={(e, newValue) => setRemark(newValue)}
              options={[
                "Traffic Delay",
                "Medical Emergency",
                "Transport Issue",
                "Other",
              ]}
              renderInput={(params) => (
                <TextField {...params} label="Select Remark" />
              )}
            />
          </Box>

          {/* Optional: if "Other", show free text field */}
          {remark === "Other" && (
            <TextField
              fullWidth
              multiline
              rows={3}
              placeholder="Enter your custom remark..."
              value={customRemark}
              onChange={(e) => setCustomRemark(e.target.value)}
              sx={{ mt: 2 }}
            />
          )}
        </DialogContent>

        <DialogActions sx={{ justifyContent: "space-between", px: 3, pb: 2 }}>
          <Button color="error" onClick={() => setRemarkModal(false)}>
            Cancel
          </Button>
          <Button
            variant="contained"
            color="primary"
            onClick={handleSubmitRemark}
            disabled={!remark || (remark === "Other" && !customRemark.trim())}
          >
            Submit
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
};

export default ScanningPageLayer;
