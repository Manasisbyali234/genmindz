import { Icon } from "@iconify/react";
import VisibilityIcon from "@mui/icons-material/Visibility"; // 👁️ Eye icon
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  IconButton,
  Typography,
} from "@mui/material";
import axios from "axios";
import { jwtDecode } from "jwt-decode";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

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

const ScanPageLayer = () => {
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
  const [userDetails, setUserDetails] = useState({});
  const [openConfirmDialog, setOpenConfirmDialog] = useState(false);
  const [openDialougeModal, setOpenDialougeModal] = useState(false);
  const [remarkModal, setRemarkModal] = useState(false);
  const [remark, setRemark] = useState("");
  const [customRemark, setCustomRemark] = useState("");
  const [showUserCard, setShowUserCard] = useState(false); // ✅ Mobile popup

  const companyId = localStorage.getItem("companyId");
  const navigate = useNavigate();

  useEffect(() => {
    const handleResize = () => {
      setIsSmallScreen(window.innerWidth < 500);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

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
    }
  };

  const handleScanBarcode = async (scannedBarcode) => {
    if (!scannedBarcode) return;

    try {
      const token = localStorage.getItem("userToken");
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
    const token = localStorage.getItem("userToken");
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
    setShowOntimeModal(false);
    setShowModal(false);
    setOpenDialougeModal(false);
  };

  const handleSubmitRemark = () => {
    const finalRemark = remark === "Other" ? customRemark.trim() : remark;
    handleSecurityApproval(true, userDetails.barcodeId, finalRemark);
    setRemarkModal(false);
    setOpenDialougeModal(false);
  };

  const fetchLast5Records = async () => {
    try {
      const response = await axios.get(
        `${process.env.REACT_APP_BACKEND_URL}/api/form/last5records/?companyId=${companyId}`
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
      {/* Cards */}
      <div className="row row-cols-xxxl-5 row-cols-lg-3 row-cols-sm-2 row-cols-1 gy-4 flex justify-content-center">
        {updatedCardData.map((item, index) => (
          <div className="col" key={index}>
            <div
              className={`card shadow-none border h-100 bg-gradient-start-${
                index + 1
              }`}
              onClick={() => navigate("/scanned-users-list")}
            >
              <div className="card-body p-20">
                <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
                  <div>
                    <p className="fw-medium text-primary-light mb-1">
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

      {/* Barcode Input */}
      <div
        className="d-flex flex-column align-items-center justify-content-center"
        style={{ minHeight: "15vh" }}
      >
        <div className="col-md-6 col-10">
          <input
            type="text"
            value={barcodeId}
            onChange={(e) => setBarcodeId(e.target.value)}
            onKeyPress={(e) =>
              e.key === "Enter" && handleScan(e.target.value.trim())
            }
            className="form-control text-center shadow-lg"
            placeholder="🔍 Scan Here"
            required
          />
        </div>
      </div>

      {/* Table */}
      <div className="card h-100 p-0 radius-12">
        <div className="card-body p-24">
          <div className="table-responsive scroll-md">
            <table className="table bordered-table sm-table mb-0">
              <thead>
                <tr>
                  {!isSmallScreen ? (
                    <>
                      <th>SN.</th>
                      <th>Image</th>
                      <th>Name</th>
                      <th>Phone</th>
                      <th>Department</th>
                      <th>Person To Meet</th>
                      <th>Reason</th>
                      <th>Date</th>
                      <th>Entry Time</th>
                      <th>Exit Time</th>
                      <th>Status</th>
                      <th>Remark</th>
                      <th>Scanned By</th>
                    </>
                  ) : (
                    <>
                      <th>Name</th>
                      <th>Action</th>
                    </>
                  )}
                </tr>
              </thead>
              <tbody>
                {users.length > 0 ? (
                  users.map((user, index) => (
                    <tr key={index}>
                      {/* Desktop view */}
                      {!isSmallScreen && (
                        <>
                          <td>{index + 1}</td>
                          <td>
                            <img
                              src={user.scannedData.profilePhoto}
                              alt="Profile"
                              className="w-40-px h-40-px rounded-circle"
                              style={{ cursor: "pointer" }}
                              onClick={() =>
                                openModal(user.scannedData.profilePhoto)
                              }
                            />
                          </td>
                          <td>{user.scannedData.name}</td>
                          <td>+91 {user.scannedData.phone}</td>
                          <td>{user?.department?.toUpperCase() || "N/A"}</td>
                          <td>{user?.personToMeet || "N/A"}</td>
                          <td>{user.scannedData.reason}</td>
                          <td>
                            {new Date(user.scannedAt).toLocaleDateString()}
                          </td>
                          <td>
                            {user.entryTime
                              ? new Date(user.scannedAt).toLocaleTimeString()
                              : "--"}
                          </td>
                          <td>
                            {user.exitTime
                              ? new Date(user.exitTime).toLocaleTimeString()
                              : "--"}
                          </td>
                          <td>
                            {{
                              onTime: "On Time",
                              preEntry: "Pre Entry",
                              postEntry: "Post Entry",
                            }[user.scanStatus] || user.scanStatus}
                          </td>
                          <td>{user.remark}</td>
                          <td>
                            {user.scannedBy === "security" &&
                              user.scannerName && <p>{user.scannerName}</p>}
                            {user.scannedBy === "admin" && <p> Admin</p>}
                          </td>
                        </>
                      )}

                      {/* Mobile view */}
                      {isSmallScreen && (
                        <>
                          <td>{user.scannedData.name}</td>
                          <td>
                            <IconButton
                              color="primary"
                              onClick={() => {
                                setUserDetails(user);
                                setShowUserCard(true);
                              }}
                            >
                              <VisibilityIcon />
                            </IconButton>
                          </td>
                        </>
                      )}
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={isSmallScreen ? "2" : "13"}
                      className="text-center"
                    >
                      No scanned records found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile Popup Card */}
          <Dialog
            open={showUserCard}
            onClose={() => setShowUserCard(false)}
            PaperProps={{
              sx: { width: "95%", borderRadius: 2, border: "2px solid #90caf9" },
            }}
          >
            <Typography
              style={{
                textAlign: "center",
                padding: "15px",
                fontWeight: "bold",
                fontSize: "20px",
              }}
            >
              User Details
            </Typography>

            <DialogContent style={{ textAlign: "left" }}>
              {/* Image */}
              <div style={{ textAlign: "center", marginBottom: "15px" }}>
                <img
                  src={userDetails?.scannedData?.profilePhoto}
                  alt="Profile"
                  style={{
                    width: "80px",
                    height: "80px",
                    borderRadius: "50%",
                    marginBottom: "10px",
                  }}
                />
              </div>

              {/* SN */}
              <DialogContentText>
                <strong style={{ color: "black" }}>SN:</strong>{" "}
                <strong>{users.findIndex((u) => u === userDetails) + 1}</strong>
              </DialogContentText>

              {/* Name */}
              <DialogContentText>
                <strong style={{ color: "black" }}>Name:</strong>{" "}
                <span
                  style={{
                    backgroundColor: "#f0f0f0",
                    padding: "4px 8px",
                    borderRadius: "6px",
                    fontWeight: "bold",
                  }}
                >
                  {userDetails?.scannedData?.name}
                </span>
              </DialogContentText>

              {/* Phone */}
              <DialogContentText>
                <strong style={{ color: "black" }}>Phone:</strong>{" "}
                <strong>+91 {userDetails?.scannedData?.phone}</strong>
              </DialogContentText>

              {/* Department */}
              <DialogContentText>
                <strong style={{ color: "black" }}>Department:</strong>{" "}
                <strong>{userDetails?.department || "N/A"}</strong>
              </DialogContentText>

              {/* Person To Meet */}
              <DialogContentText>
                <strong style={{ color: "black" }}>Person To Meet:</strong>{" "}
                <strong>{userDetails?.personToMeet || "N/A"}</strong>
              </DialogContentText>

              {/* Reason */}
              <DialogContentText>
                <strong style={{ color: "black" }}>Reason:</strong>{" "}
                <strong>{userDetails?.scannedData?.reason}</strong>
              </DialogContentText>

              {/* Date */}
              <DialogContentText>
                <strong style={{ color: "black" }}>Date:</strong>{" "}
                <strong>
                  {userDetails?.scannedAt
                    ? new Date(userDetails.scannedAt).toLocaleDateString()
                    : "N/A"}
                </strong>
              </DialogContentText>

              {/* Entry Time */}
              <DialogContentText>
                <strong style={{ color: "black" }}>Entry Time:</strong>{" "}
                <strong>
                  {userDetails?.entryTime
                    ? new Date(userDetails.scannedAt).toLocaleTimeString()
                    : "--"}
                </strong>
              </DialogContentText>

              {/* Exit Time */}
              <DialogContentText>
                <strong style={{ color: "black" }}>Exit Time:</strong>{" "}
                <strong>
                  {userDetails?.exitTime
                    ? new Date(userDetails.exitTime).toLocaleTimeString()
                    : "--"}
                </strong>
              </DialogContentText>

              {/* Status */}
              <DialogContentText>
                <strong style={{ color: "black" }}>Status:</strong>{" "}
                <strong>{userDetails?.scanStatus}</strong>
              </DialogContentText>

              {/* Remark */}
              <DialogContentText>
                <strong style={{ color: "black" }}>Remark:</strong>{" "}
                <strong>{userDetails?.remark}</strong>
              </DialogContentText>

              {/* Scanned By */}
              <DialogContentText>
                <strong style={{ color: "black" }}>Scanned By:</strong>{" "}
                <strong>
                  {userDetails?.scannedBy === "security"
                    ? userDetails?.scannerName
                    : userDetails?.scannedBy}
                </strong>
              </DialogContentText>
            </DialogContent>

            <DialogActions>
              <Button onClick={() => setShowUserCard(false)}>Close</Button>
            </DialogActions>
          </Dialog>
        </div>
      </div>
    </>
  );
};

export default ScanPageLayer;
