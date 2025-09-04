import {
  Check as CheckIcon,
  Clear as ClearIcon,
  Refresh as RefreshIcon,
  Visibility as VisibilityIcon,
} from "@mui/icons-material";
import { IconButton } from "@mui/material";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Modal, ModalBody } from "reactstrap";
import { io } from "socket.io-client";

const socket = io(process.env.REACT_APP_BACKEND_URL);

const RequestPageLayer = () => {
  const [forms, setForms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedAction, setSelectedAction] = useState("");
  const [selectedFormId, setSelectedFormId] = useState(null);
  const [modalShow, setModalShow] = useState(false);
  const [detailsModal, setDetailsModal] = useState(null);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);

  // ✅ Detect screen resize
  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // ✅ Fetch forms
  const fetchForms = async () => {
    setLoading(true);
    try {
      const companyId = localStorage.getItem("companyId");
      const response = await fetch(
        `${process.env.REACT_APP_BACKEND_URL}/api/form/allForms/?companyId=${companyId}`
      );
      const data = await response.json();

      const currentTime = new Date();
      const filteredForms = data.forms
        .filter((form) => {
          const visitingEndTime = new Date(`${form.date}T${form.timeTo}`);
          return form.status === "Pending" && visitingEndTime >= currentTime;
        })
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 5);

      setForms(filteredForms);
    } catch (error) {
      console.error("Error fetching forms:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchForms();
    const interval = setInterval(fetchForms, 500000);

    socket.on("statusUpdated", (updatedData) => {
      const now = new Date();
      const visitEnd = new Date(`${updatedData.date}T${updatedData.timeTo}`);
      const isValid = updatedData.status === "Pending" && visitEnd >= now;

      setForms((prev) => {
        const newList = prev.filter((form) => form._id !== updatedData.formId);
        if (isValid) {
          return [
            { ...updatedData, _id: updatedData.formId },
            ...newList,
          ]
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
            .slice(0, 5);
        }
        return newList;
      });
    });

    return () => {
      clearInterval(interval);
      socket.off("statusUpdated");
    };
  }, []);

  const handleRefresh = () => fetchForms();

  const updateStatus = async (formId, status) => {
    try {
      const response = await fetch(
        `${process.env.REACT_APP_BACKEND_URL}/api/form/statusUpdate/${formId}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status }),
        }
      );

      if (response.ok) {
        fetchForms();
      } else {
        const result = await response.json();
        alert(result.message);
      }
    } catch (error) {
      console.error("Error updating status:", error);
    }
  };

  const handleConfirmAction = () => {
    updateStatus(selectedFormId, selectedAction);
    setShowModal(false);
    setSelectedFormId(null);
  };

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

  return (
    <div className="card radius-16 mt-24">
      <div className="card-header d-flex align-items-center flex-wrap gap-2 justify-content-between">
        <h6 className="mb-2 fw-bold text-lg mb-0 text-sm">New Request Details</h6>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <RefreshIcon onClick={handleRefresh} className="cursor-pointer" />
          <Link
            className="text-primary-600 hover-text-primary d-flex align-items-center gap-1"
            to="/all-users-list"
          >
            View All
          </Link>
        </div>
      </div>

      <div className="card-body">
        <div className="table-responsive scroll-md visitor-table-wrapper">
          {loading ? (
            <div className="d-flex justify-content-center py-4">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
            </div>
          ) : isMobile ? (
            // ✅ Mobile simplified view
            <table className="table bordered-table sm-table mb-0">
              <thead>
                <tr>
                  <th className="text-center text-sm">Name</th>
                  <th className="text-center text-sm">Action</th>
                </tr>
              </thead>
              <tbody>
                {forms.length > 0 ? (
                  forms.map((user, index) => (
                    <tr key={index}>
                      <td className="text-center text-sm">{user.name}</td>
                      <td className="text-center text-sm d-flex justify-content-center gap-2">
                        <IconButton
                          size="small"
                          onClick={() => {
                            setSelectedAction("Approved");
                            setSelectedFormId(user._id);
                            setShowModal(true);
                          }}
                        >
                          <CheckIcon className="text-success" />
                        </IconButton>
                        <IconButton
                          size="small"
                          onClick={() => {
                            setSelectedAction("Rejected");
                            setSelectedFormId(user._id);
                            setShowModal(true);
                          }}
                        >
                          <ClearIcon className="text-danger" />
                        </IconButton>
                        <IconButton
                          size="small"
                          onClick={() => setDetailsModal(user)}
                        >
                          <VisibilityIcon className="text-primary" />
                        </IconButton>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="2" className="text-center text-sm">
                      No requests found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          ) : (
            // ✅ Desktop full view
            <table className="table bordered-table sm-table mb-0">
              <thead>
                <tr>
                  <th className="text-center text-sm">Visiting Date</th>
                  <th className="text-center text-sm">Timing</th>
                  <th className="text-center text-sm">Image</th>
                  <th className="text-center text-sm">Name</th>
                  <th className="text-center text-sm">Organizer Name</th>
                  <th className="text-center text-sm">Department</th>
                  <th className="text-center text-sm">Person To Meet</th>
                  <th className="text-center text-sm">Reason</th>
                  <th className="text-center text-sm">File</th>
                  <th className="text-center text-sm">Action</th>
                </tr>
              </thead>
              <tbody>
                {forms.length > 0 ? (
                  forms.map((user, index) => (
                    <tr key={index}>
                      <td className="text-center text-sm">
                        {new Date(user.date).toLocaleDateString("en-GB")}
                      </td>
                      <td className="text-center text-sm">
                        {formatTime(user.timeFrom)} - {formatTime(user.timeTo)}
                      </td>
                      <td>
                        <img
                          src={user.profilePhoto}
                          alt="Profile"
                          className="w-40-px h-40-px rounded-circle"
                          style={{ cursor: "pointer" }}
                          onClick={() => setModalShow(true)}
                        />
                      </td>
                      <td className="text-center text-sm">{user.name}</td>
                      <td className="text-center text-sm">
                        {user.organizerName}
                      </td>
                      <td className="text-center text-sm">
                        {(user.department?.name).toUpperCase()}
                      </td>
                      <td className="text-center text-sm">
                        {user.personToMeet?.name}
                      </td>
                      <td className="text-center text-sm">{user.reason}</td>
                      <td className="text-center text-sm">
                        {user.file ? (
                          <a
                            href={user.file}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            View
                          </a>
                        ) : (
                          "No File"
                        )}
                      </td>
                      <td className="text-center text-sm">
                        <button
                          className="btn btn-sm btn-success mx-1"
                          onClick={() => {
                            setSelectedAction("Approved");
                            setSelectedFormId(user._id);
                            setShowModal(true);
                          }}
                        >
                          Approve
                        </button>
                        <button
                          className="btn btn-sm btn-danger mx-1"
                          onClick={() => {
                            setSelectedAction("Rejected");
                            setSelectedFormId(user._id);
                            setShowModal(true);
                          }}
                        >
                          Reject
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="10" className="text-center text-sm">
                      No requests found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* 👁 Details Modal */}
      {detailsModal && (
        <Modal
          isOpen={true}
          toggle={() => setDetailsModal(null)}
          centered
          size="lg"
        >
          <ModalBody
            style={{
              maxHeight: "80vh",
              overflowY: "auto",
              border: "2px solid #007bff", // 🔵 Blue border
              borderRadius: "12px",
              boxShadow: "0 0 12px rgba(0, 123, 255, 0.4)", // 🔵 Soft glow
            }}
          >
            <h6 className="fw-bold mb-3 text-center">Request Details</h6>
            <div className="d-flex flex-column gap-2 text-center">
              <img
                src={detailsModal.profilePhoto}
                alt="Profile"
                style={{
                  width: "120px", // ⬇️ Smaller size
                  height: "120px",
                  borderRadius: "50%",
                  objectFit: "cover",
                  margin: "0 auto",
                  boxShadow: "0 0 10px rgba(0, 123, 255, 0.5)", // 🔵 Light blue edge glow
                }}
                className="mb-3"
              />
              <p><strong>Visiting Date:</strong> {new Date(detailsModal.date).toLocaleDateString("en-GB")}</p>
              <p><strong>Timing:</strong> {formatTime(detailsModal.timeFrom)} - {formatTime(detailsModal.timeTo)}</p>
              <p><strong>Name:</strong> {detailsModal.name}</p>
              <p><strong>Organizer Name:</strong> {detailsModal.organizerName}</p>
              <p><strong>Department:</strong> {(detailsModal.department?.name)?.toUpperCase()}</p>
              <p><strong>Person To Meet:</strong> {detailsModal.personToMeet?.name}</p>
              <p><strong>Reason:</strong> {detailsModal.reason}</p>
              <p>
                <strong>File:</strong>{" "}
                {detailsModal.file ? (
                  <a
                    href={detailsModal.file}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    View
                  </a>
                ) : (
                  "No File"
                )}
              </p>
            </div>
            <div className="d-flex justify-content-center gap-3 mt-4">
              <button
                className="btn btn-secondary"
                onClick={() => setDetailsModal(null)}
              >
                Close
              </button>
            </div>
          </ModalBody>
        </Modal>
      )}

      {/* ✅ Confirmation Modal */}
      {showModal && (
        <div
          className="modal-backdrop"
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "90vw",
            height: "90vh",
            backgroundColor: "rgba(0, 0, 0, 0.5)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 1050,
          }}
        >
          <div
            className="modal-container"
            style={{
              backgroundColor: "#fff",
              borderRadius: "8px",
              maxWidth: "400px",
              width: "90%",
              padding: "20px",
              boxShadow: "0 4px 10px rgba(0,0,0,0.2)",
              textAlign: "center",
            }}
          >
            <h5 className="modal-title mb-3">Confirm Action</h5>
            <p>Are you sure you want to {selectedAction} this form?</p>
            <div className="d-flex justify-content-center gap-3 mt-3">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setShowModal(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleConfirmAction}
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RequestPageLayer;
