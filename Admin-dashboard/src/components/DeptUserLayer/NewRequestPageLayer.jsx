import {
  Check as CheckIcon,
  Clear as ClearIcon,
  Close as CloseIcon,
  Visibility as VisibilityIcon,
  WarningAmber as WarningIcon,
} from "@mui/icons-material";
import { IconButton } from "@mui/material";
import moment from "moment";
import { useEffect, useState } from "react";
import { Modal, ModalBody } from "reactstrap";
import { io } from "socket.io-client";

const socket = io(process.env.REACT_APP_BACKEND_URL);

const NewRequestPageLayer = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const recordsPerPage = 15;
  const [forms, setForms] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedAction, setSelectedAction] = useState("");
  const [selectedFormId, setSelectedFormId] = useState(null);

  const [photoModalShow, setPhotoModalShow] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  const deptUserEmail = localStorage.getItem("DeptUserEmail");

  const fetchForms = async () => {
    try {
      const companyId = localStorage.getItem("companyId");
      const response = await fetch(
        `${process.env.REACT_APP_BACKEND_URL}/api/form/allForms/?companyId=${companyId}`
      );
      const data = await response.json();

      if (!data.forms || !Array.isArray(data.forms)) {
        console.error("Invalid forms data received:", data);
        return;
      }

      const filteredForms = data.forms.filter(
        (form) =>
          form?.personToMeet?.email && form.personToMeet.email === deptUserEmail
      );

      const sortedForms = filteredForms.sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
      );

      setForms(sortedForms);
    } catch (error) {
      console.error("Error fetching forms:", error);
    }
  };

  useEffect(() => {
    fetchForms();

    const intervalId = setInterval(() => {
      fetchForms();
    }, 5000);

    socket.on("statusUpdated", (updatedData) => {
      setForms((prevForms) =>
        prevForms.map((form) =>
          form._id === updatedData.formId
            ? { ...form, status: updatedData.status, ...updatedData }
            : form
        )
      );
    });

    return () => {
      clearInterval(intervalId);
      socket.off("statusUpdated");
    };
  }, []);

  const totalPages = Math.ceil(forms.length / recordsPerPage);
  const indexOfLastRecord = currentPage * recordsPerPage;
  const indexOfFirstRecord = indexOfLastRecord - recordsPerPage;
  const currentUsers = forms.slice(indexOfFirstRecord, indexOfLastRecord);

  const handlePageChange = (page) => {
    setCurrentPage(page);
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

  const updateStatus = async (formId, status) => {
    try {
      const response = await fetch(
        `${process.env.REACT_APP_BACKEND_URL}/api/form/statusUpdate/${formId}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status }),
        }
      );

      const result = await response.json();
      if (!response.ok) {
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

  const openModal = (user, sn) => {
    setSelectedUser({ ...user, sn });
    setPhotoModalShow(true);
  };

  return (
    <>
      <div className="card radius-16 mt-24">
        <div className="card-body">
          {forms.length === 0 ? (
            <div className="text-center py-5">
              <h4>No records found</h4>
              <p>There are no forms to display at the moment.</p>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="table-responsive scroll-md visitor-table-wrapper d-none d-md-block">
                <table className="table bordered-table sm-table mb-0">
                  <thead>
                    <tr>
                      <th className="text-center text-sm">SN.</th>
                      <th className="text-center text-sm">Visiting Date</th>
                      <th className="text-center text-sm">Timings</th>
                      <th className="text-center text-sm">Image</th>
                      <th className="text-center text-sm">Name</th>
                      <th className="text-center text-sm">Organizer Name</th>
                      <th className="text-center text-sm">Department</th>
                      <th className="text-center text-sm">Person To Meet</th>
                      <th className="text-center text-sm">Reason</th>
                      <th className="text-center text-sm">File</th>
                      <th className="action-col text-center text-sm">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentUsers?.map((user, index) => {
                      const visitEndTime = moment(
                        `${user.date} ${user.timeTo}`,
                        "YYYY-MM-DD HH:mm"
                      );
                      const isExpired =
                        moment().isAfter(visitEndTime) &&
                        user.status === "Pending";
                      return (
                        <tr key={index}>
                          <td className="text-center text-sm">
                            {indexOfFirstRecord + index + 1}
                          </td>
                          <td className="text-center text-sm">
                            {new Date(user.date).toLocaleDateString("en-GB")}
                          </td>
                          <td className="text-center text-sm">
                            {formatTime(user.timeFrom)} -{" "}
                            {formatTime(user.timeTo)}
                          </td>
                          <td>
                            <div className="d-flex align-items-center">
                              <img
                                src={user.profilePhoto}
                                alt="Profile"
                                className="w-40-px h-40-px rounded-circle"
                                style={{ cursor: "pointer" }}
                              />
                            </div>
                          </td>
                          <td className="text-center text-sm">{user.name}</td>
                          <td className="text-center text-sm">
                            {user.organizerName}
                          </td>
                          <td className="text-center text-sm">
                            {user.department?.name?.toUpperCase()}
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
                                className="btn btn-sm btn-primary"
                              >
                                View Document
                              </a>
                            ) : (
                              "No File"
                            )}
                          </td>
                          <td className="text-center text-sm">
                            {isExpired ? (
                              <button
                                className="btn btn-sm"
                                style={{
                                  backgroundColor: "white",
                                  color: "#6c757d",
                                  border: "1px solid #6c757d",
                                  fontWeight: "500",
                                  cursor: "not-allowed",
                                }}
                                disabled
                              >
                                Expired
                              </button>
                            ) : (
                              <div className="d-flex justify-content-center gap-2">
                                <button
                                  className="btn btn-sm btn-success"
                                  onClick={() => {
                                    setSelectedAction("Approved");
                                    setSelectedFormId(user._id);
                                    setShowModal(true);
                                  }}
                                >
                                  Approve
                                </button>
                                <button
                                  className="btn btn-sm btn-danger"
                                  onClick={() => {
                                    setSelectedAction("Rejected");
                                    setSelectedFormId(user._id);
                                    setShowModal(true);
                                  }}
                                >
                                  Reject
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Table */}
              <div className="d-md-none">
                <table className="table bordered-table mb-0">
                  <thead>
                    <tr>
                      <th className="text-center">Name</th>
                      <th className="text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentUsers?.map((user, index) => {
                      const visitEndTime = moment(
                        `${user.date} ${user.timeTo}`,
                        "YYYY-MM-DD HH:mm"
                      );
                      const isExpired =
                        moment().isAfter(visitEndTime) &&
                        user.status === "Pending";

                      return (
                        <tr key={index}>
                          <td className="text-center">{user.name}</td>
                          <td className="text-center">
                            <div className="d-flex justify-content-center gap-2">
                              {isExpired ? (
                                <WarningIcon style={{ color: "orange" }} />
                              ) : (
                                <>
                                  <CheckIcon
                                    style={{
                                      color: "green",
                                      cursor: "pointer",
                                    }}
                                    onClick={() => {
                                      setSelectedAction("Approved");
                                      setSelectedFormId(user._id);
                                      setShowModal(true);
                                    }}
                                  />
                                  <ClearIcon
                                    style={{
                                      color: "red",
                                      cursor: "pointer",
                                    }}
                                    onClick={() => {
                                      setSelectedAction("Rejected");
                                      setSelectedFormId(user._id);
                                      setShowModal(true);
                                    }}
                                  />
                                </>
                              )}
                              <VisibilityIcon
                                style={{ color: "blue", cursor: "pointer" }}
                                onClick={() =>
                                  openModal(user, indexOfFirstRecord + index + 1)
                                }
                              />
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {/* Modal for mobile details */}
          <Modal
            isOpen={photoModalShow}
            toggle={() => setPhotoModalShow(false)}
            centered
          >
            <ModalBody
              className="position-relative text-center"
              style={{
                backgroundColor: "#b8d1f0ff",
                borderRadius: "12px",
                padding: "20px",
              }}
            >
              <IconButton
                onClick={() => setPhotoModalShow(false)}
                className="position-absolute"
                style={{ top: 10, right: 10 }}
              >
                <CloseIcon />
              </IconButton>

              {selectedUser && (
                <div>
                  <img
                    src={selectedUser.profilePhoto}
                    alt="Profile"
                    className="rounded-circle mb-3"
                    style={{
                      width: "80px",
                      height: "80px",
                      objectFit: "cover",
                      border: "3px solid #cff0f7ff",
                    }}
                  />
                  <table className="table table-bordered text-start">
                    <tbody>
                      <tr>
                        <th>SN.</th>
                        <td>{selectedUser.sn}</td>
                      </tr>
                      <tr>
                        <th>Visiting Date</th>
                        <td>
                          {new Date(selectedUser.date).toLocaleDateString(
                            "en-GB"
                          )}
                        </td>
                      </tr>
                      <tr>
                        <th>Timings</th>
                        <td>
                          {formatTime(selectedUser.timeFrom)} -{" "}
                          {formatTime(selectedUser.timeTo)}
                        </td>
                      </tr>
                      <tr>
                        <th>Name</th>
                        <td>{selectedUser.name}</td>
                      </tr>
                      <tr>
                        <th>Organizer Name</th>
                        <td>{selectedUser.organizerName}</td>
                      </tr>
                      <tr>
                        <th>Department</th>
                        <td>{selectedUser.department?.name}</td>
                      </tr>
                      <tr>
                        <th>Person To Meet</th>
                        <td>{selectedUser.personToMeet?.name}</td>
                      </tr>
                      <tr>
                        <th>Reason</th>
                        <td>{selectedUser.reason}</td>
                      </tr>
                      <tr>
                        <th>File</th>
                        <td>
                          {selectedUser.file ? (
                            <a
                              href={selectedUser.file}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              View Document
                            </a>
                          ) : (
                            "No File"
                          )}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              )}
            </ModalBody>
          </Modal>
        </div>
      </div>
    </>
  );
};

export default NewRequestPageLayer;
