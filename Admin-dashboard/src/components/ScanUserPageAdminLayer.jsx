import { Icon } from "@iconify/react";
import { Close as CloseIcon } from "@mui/icons-material";
import {
  Autocomplete,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  IconButton,
  TextField,
  Typography,
} from "@mui/material";
import axios from "axios";
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Modal, ModalBody } from "reactstrap";
import { jwtDecode } from "jwt-decode";

const cardData = [
  {
    title: "Total Users",
    count: 0,
    bg: "bg-cyan",
    icon: "fluent:people-20-filled",
  },
  {
    title: "Today's Entry",
    count: 0,
    bg: "bg-success",
    icon: "fluent:people-20-filled",
  },
  {
    title: "Today's Exit",
    count: 0,
    bg: "bg-danger",
    icon: "fluent:people-20-filled",
  },
];

const ScanUserPageAdminLayer = () => {
  const [barcodeId, setBarcodeId] = useState("");
  const [users, setUsers] = useState([]);
  const [totalEntry, setTotalEntry] = useState(0);
  const [totalExit, setTotalExit] = useState(0);
  const [totalUsers, setTotalUsers] = useState(0);
  const [isSmallScreen, setIsSmallScreen] = useState(window.innerWidth < 500);
  const [photoModalShow, setPhotoModalShow] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [showOntimeModal, setShowOntimeModal] = useState(false);
  const [openDialougeModal, setOpenDialougeModal] = useState(false);
  const [userDetails, setUserDetails] = useState({});
  const [openConfirmDialog, setOpenConfirmDialog] = useState(false);
  const [remarkModal, setRemarkModal] = useState(false);
  const [remark, setRemark] = useState("");
  const [customRemark, setCustomRemark] = useState("");
  const navigate = useNavigate();
  const companyId = localStorage.getItem("companyId");

  useEffect(() => {
    const handleResize = () => {
      setIsSmallScreen(window.innerWidth < 500);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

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

  // API call function to send the barcode ID
  const handleScan = async (barcodeId) => {
    try {
      const checkResponse = await axios.get(
        `${process.env.REACT_APP_BACKEND_URL}/api/form/check-scan?barcodeId=${barcodeId}`
      );

      if (checkResponse.data.alreadyScanned) {
        setBarcodeId(barcodeId);
        setOpenConfirmDialog(true);
        return;
      }

      handleScanBarcode(barcodeId);
    } catch (error) {
      alert(
        error.response?.data?.message || "Failed to connect to the server."
      );
      // setTimeout(() => {
      //   navigate(-1);
      // }, 4000);
    }
  };

  const handleScanBarcode = async (scannedBarcode) => {
    if (!scannedBarcode) return;

    try {
      const token = localStorage.getItem("adminToken");
      const decoded = jwtDecode(token);
      const role = decoded.role;

      const response = await axios.post(
        `${process.env.REACT_APP_BACKEND_URL}/api/form/scan?barcodeId=${scannedBarcode}`,
        {
          scannedBy: role,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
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
        alert("Scan Successful!");
        fetchLast5Records();
        fetchTotalUsers();
        fetchCounts();
        setBarcodeId("");
      }
    } catch (error) {
      console.error("Error scanning:", error);
      alert(
        error.response?.data?.message || "An error occurred while scanning."
      );
      setBarcodeId("");
      fetchLast5Records();
    }
  };

  const handleSecurityApproval = async (approved, barcodeId, remark) => {
    const token = localStorage.getItem("adminToken");
    const decoded = jwtDecode(token);
    const role = decoded.role;

    if (approved) {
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
        alert("Entry time overridden!");
        setBarcodeId("");
        fetchLast5Records();
        fetchCounts();
        fetchTotalUsers();
      }
    } else {
      alert("Entry denied. Please try again later.");
      setBarcodeId("");
      fetchLast5Records();
      fetchCounts();
      fetchTotalUsers();
    }
    setShowModal(false);
    setOpenDialougeModal(false);
    setShowOntimeModal(false);
  };

  const handleSubmitRemark = () => {
    const finalRemark = remark === "Other" ? customRemark.trim() : remark;
    handleSecurityApproval(true, userDetails.barcodeId, finalRemark);
    setRemarkModal(false);
    setOpenDialougeModal(false); // Close main modal after approval
  };

  const fetchLast5Records = async () => {
    try {
      const companyId = localStorage.getItem("companyId");
      const response = await axios.get(
        `${process.env.REACT_APP_BACKEND_URL}/api/form/last5records?companyId=${companyId}`
      );
      setUsers(response.data.data);
    } catch (error) {
      console.error("Error fetching last 5 records:", error);
    }
  };

  const fetchCounts = async () => {
    try {
      const response = await axios.get(
        `${process.env.REACT_APP_BACKEND_URL}/api/form/entry-exit-count/?companyId=${companyId}`
      );

      setTotalEntry(response.data.data.totalEntries);
      setTotalExit(response.data.data.totalExits);
    } catch (error) {
      console.error("Error fetching counts:", error);
    }
  };

  const fetchTotalUsers = async () => {
    try {
      const response = await axios.get(
        `${process.env.REACT_APP_BACKEND_URL}/api/form/todayVistedUsers/?companyId=${companyId}`
      );

      setTotalUsers(response.data.data.todayVisitors);
    } catch (error) {
      console.error("Error fetching users", error);
    }
  };

  // Update cardData with dynamic counts
  const updatedCardData = cardData.map((item) => {
    if (item.title === "Today's Entry") {
      item.count = totalEntry;
    } else if (item.title === "Today's Exit") {
      item.count = totalExit;
    } else if (item.title === "Total Users") {
      item.count = totalUsers;
    }
    return item;
  });

  useEffect(() => {
    fetchLast5Records();
    fetchCounts();
    fetchTotalUsers();
  }, []);

  const openModal = (photo) => {
    setSelectedPhoto(photo);
    setPhotoModalShow(true);
  };

  return (
    <>
      {/* Cards Displaying Employee & Security Count */}
      <div className="row row-cols-xxxl-5 row-cols-lg-3 row-cols-sm-2 row-cols-1 gy-4 flex justify-content-center">
        {updatedCardData.map((item, index) => (
          <div className="col" key={index}>
            <div
              className={`card shadow-none border h-100 bg-gradient-start-${
                index + 1
              }`}
              onClick={() => navigate("/scanned-users-list-admin")}
            >
              <div className="card-body p-20">
                <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
                  <div>
                    <p className="fw-medium text-primary-light text-sm mb-1">
                      {item.title}
                    </p>
                    <h6 className="mb-0">{item.count}</h6>
                  </div>
                  <div
                    className={`w-50-px h-50-px ${item.bg} rounded-circle d-flex justify-content-center align-items-center`}
                  >
                    <Icon
                      icon={item.icon}
                      className="text-white text-2xl mb-0"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div
        className="d-flex flex-column align-items-center justify-content-center"
        style={{ minHeight: "15vh" }}
      >
        <div className="col-md-6 col-10">
          <div style={{ position: "relative" }}>
            <Icon
              icon="tdesign:scan"
              style={{
                position: "absolute",
                left: "12px",
                top: "50%",
                transform: "translateY(-50%)",
                fontSize: "1.5rem",
                color: "#007bff",
                pointerEvents: "none", // Prevents blocking input interaction
              }}
            />
            <input
              type="text"
              value={barcodeId}
              onChange={(e) => setBarcodeId(e.target.value)}
              onKeyPress={(e) =>
                e.key === "Enter" && handleScan(e.target.value.trim())
              }
              className="form-control shadow-lg"
              placeholder="Scan Here"
              required
              style={{
                padding: "12px 12px 12px 40px", // Enough space for the icon on the left
                fontSize: "1.2rem",
                borderRadius: "8px",
                border: "2px solid #007bff",
                outline: "none",
                transition: "all 0.3s ease-in-out",
                width: "100%",
              }}
            />
          </div>
        </div>
      </div>

      <div
        className="card h-100 p-0 radius-12"
        style={{ minHeight: isSmallScreen ? "80vh" : "auto" }}
      >
        <div className="card-body p-24">
          <div className="table-responsive scroll-md">
            <table className="table bordered-table sm-table mb-0">
              <thead>
                <tr>
                  <th className="text-center text-sm">SN.</th>
                  <th className="text-center text-sm">Image</th>
                  <th className="text-center text-sm">Name</th>
                  <th className="text-center text-sm">Phone</th>
                  <th className="text-center text-sm">Department</th>
                  <th className="text-center text-sm">Person To Meet</th>
                  <th className="text-center text-sm">Reason</th>
                  <th className="text-center text-sm">Date</th>
                  <th className="text-center text-sm">Entry Time</th>
                  <th className="text-center text-sm">Exit Time</th>
                  <th className="text-center text-sm">Status</th>
                  <th className="text-center text-sm">Remark</th>
                  <th className="text-center text-sm">Scanned By</th>
                </tr>
              </thead>
              <tbody>
                {users.length > 0 ? (
                  users.map((user, index) => (
                    <tr key={index}>
                      <td className="text-center text-sm">{index + 1}</td>
                      <td className="text-center text-sm">
                        <img
                          src={user.scannedData.profilePhoto}
                          alt="Profile"
                          className="w-40-px h-40-px rounded-circle flex-shrink-0 me-12 overflow-hidden"
                          style={{ cursor: "pointer" }}
                          onClick={() =>
                            openModal(user.scannedData.profilePhoto)
                          }
                        />
                      </td>
                      <td className="text-center text-sm">
                        {user.scannedData.name}
                      </td>
                      <td className="text-center text-sm">
                        +91 {user.scannedData.phone}
                      </td>
                      <td className="text-center text-sm">
                        {user?.department?.toUpperCase() || "N/A"}
                      </td>
                      <td className="text-center text-sm">
                        {user?.personToMeet || "N/A"}
                      </td>
                      <td className="text-center text-sm">
                        {user.scannedData.reason}
                      </td>
                      <td className="text-center text-sm">
                        {new Date(user.scannedAt).toLocaleDateString()}
                      </td>
                      <td className="text-center text-sm">
                        {user.entryTime
                          ? new Date(user.scannedAt).toLocaleTimeString()
                          : "--"}
                      </td>
                      <td className="text-center text-sm">
                        {user.exitTime
                          ? new Date(user.exitTime).toLocaleTimeString()
                          : "--"}
                      </td>
                      <td className="text-center text-sm">
                        {{
                          onTime: "On Time",
                          preEntry: "Pre Entry",
                          postEntry: "Post Entry",
                        }[user.scanStatus] || user.scanStatus}
                      </td>
                      <td className="text-center text-sm">{user.remark}</td>
                      <td className="text-center text-sm">
                        {user.scannedBy === "security" && user.scannerName && (
                          <p className="text-center text-sm">
                            {user.scannerName}
                          </p>
                        )}

                        {user.scannedBy === "admin" && (
                          <p className="text-center text-sm"> Admin</p>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="10" className="text-center text-sm">
                      No scanned records found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <Modal
            isOpen={photoModalShow}
            toggle={() => setPhotoModalShow(false)}
            centered
          >
            <ModalBody className="position-relative text-center">
              <IconButton
                onClick={() => setPhotoModalShow(false)}
                className="position-absolute"
                style={{ top: 10, right: 10 }}
              >
                <CloseIcon />
              </IconButton>
              {selectedPhoto && (
                <img
                  src={selectedPhoto}
                  alt="Profile"
                  className="img-fluid rounded"
                />
              )}
            </ModalBody>
          </Modal>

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
                <strong>Date:</strong> {userDetails?.date}
              </DialogContentText>
              <DialogContentText>
                <strong>Timings:</strong> {formatTime(userDetails?.timeFrom)} -{" "}
                {formatTime(userDetails?.timeTo)}
              </DialogContentText>
              <DialogContentText>
                <strong>Person To Meet:</strong> {userDetails?.personToMeet || "N/A"}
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

          {/* Accept & Reject Dialog For pre entry */}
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
                <strong>Date:</strong> {userDetails?.date}
              </DialogContentText>
              <DialogContentText>
                <strong>Timings:</strong> {formatTime(userDetails?.timeFrom)} -{" "}
                {formatTime(userDetails?.timeTo)}
              </DialogContentText>
              <DialogContentText>
                <strong>Person To Meet:</strong> {userDetails?.personToMeet || "N/A"}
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

          {/* Accept & Reject Dialog For Post entry */}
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
                <strong>Date:</strong> {userDetails?.date}
              </DialogContentText>
              <DialogContentText>
                <strong>Timings:</strong> {formatTime(userDetails?.timeFrom)} -{" "}
                {formatTime(userDetails?.timeTo)}
              </DialogContentText>
              <DialogContentText>
                <strong>Person To Meet:</strong> {userDetails?.personToMeet || "N/A"}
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

            <DialogActions
              sx={{ justifyContent: "space-between", px: 3, pb: 2 }}
            >
              <Button color="error" onClick={() => setRemarkModal(false)}>
                Cancel
              </Button>
              <Button
                variant="contained"
                color="primary"
                onClick={handleSubmitRemark}
                disabled={
                  !remark || (remark === "Other" && !customRemark.trim())
                }
              >
                Submit
              </Button>
            </DialogActions>
          </Dialog>

          {/* Confirmation Dialog */}
          <Dialog
            open={openConfirmDialog}
            onClose={() => setOpenConfirmDialog(false)}
            PaperProps={{
              sx: {
                width: {
                  xs: "70%", // for mobile screens (extra small devices)
                  sm: "400px", // for tablets and up (small devices and bigger)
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
              Confirm Exit Time
            </Typography>
            <DialogContent>
              <DialogContentText>
                Do you want to update the exit time?
              </DialogContentText>
            </DialogContent>
            <DialogActions>
              <Button
                onClick={() => {
                  setOpenConfirmDialog(false);
                }}
                color="secondary"
              >
                Cancel
              </Button>
              <Button
                onClick={() => {
                  setOpenConfirmDialog(false);
                  handleScanBarcode(barcodeId);
                }}
                color="primary"
                autoFocus
              >
                Confirm
              </Button>
            </DialogActions>
          </Dialog>
        </div>
      </div>
    </>
  );
};

export default ScanUserPageAdminLayer;
