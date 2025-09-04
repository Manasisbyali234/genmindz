import { Icon } from "@iconify/react/dist/iconify.js";
import axios from "axios";
import { useEffect, useState } from "react";
import defaultFavicon from "../assets/logo/logo-icon.png";
import defaultLogo from "../assets/logo/logo-light.png";
import CropModal from "./CropModal";
import { useNavigate } from "react-router-dom";

const ViewProfileLayer = () => {
  // const [imagePreview, setImagePreview] = useState(
  //   "assets/images/user-grid/user-grid-img13.png"
  // );
  const navigate = useNavigate();
  const [details, setDetails] = useState({});
  const [imageChanged, setImageChanged] = useState(false);
  const [faviconChanged, setFaviconChanged] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [cropType, setCropType] = useState(null); // 'logo' or 'favicon'
  const [showCropModal, setShowCropModal] = useState(false);
  const [locations, setLocations] = useState([]);
  const [locationEnabled, setLocationEnabled] = useState(true);
  // const [showLocationModal, setShowLocationModal] = useState(false);
  // const [newLocation, setNewLocation] = useState("");
  const [isProUser, setIsProUser] = useState(false);

  const handleLocationChange = (e) => {
    const selectedValue = e.target.value;

    if (selectedValue === "add") {
      navigate("/locations"); // change to your actual path
    } else {
      // handle selected location value
      console.log("Selected Location:", selectedValue);
    }
  };

  useEffect(() => {
    const fetchLocations = async () => {
      try {
        const adminId = localStorage.getItem("adminId");
        const response = await axios.get(
          `${process.env.REACT_APP_BACKEND_URL}/api/location/?adminId=${adminId}`
        );

        if (response.status === 200) {
          setLocations(response.data);
        }
      } catch (error) {
        console.error("Error fetching locations", error.message);
      }
    };
    fetchLocations();
  }, []);

  useEffect(() => {
    const fetchAdminDetails = async () => {
      try {
        const adminId = localStorage.getItem("adminId");
        if (!adminId) {
          console.warn("Admin ID not found in localStorage.");
          return;
        }

        const response = await axios.get(
          `${process.env.REACT_APP_BACKEND_URL}/admin/details/${adminId}`
        );

        const admin = response.data.admin;
        setDetails(admin);

        // Optional: If needed in future
        // if (admin.locations) setLocations(admin.locations);

        if (response.data.admin.planCategory === "pro") {
          setIsProUser(true);
        }

        if ("locationEnabled" in admin) {
          setLocationEnabled(admin.locationEnabled);
        }
      } catch (error) {
        console.error("Error fetching admin details:", error.message);
      }
    };

    fetchAdminDetails();
  }, []);

  useEffect(() => {
    if (details?.clogo && !imageChanged) {
      setImagePreview(details.clogo);
    }
    if (details?.cfavIcon && !faviconChanged) {
      setFaviconPreview(details.cfavIcon);
    }
  }, [details]);

  const [imagePreview, setImagePreview] = useState(defaultLogo);
  const [faviconPreview, setFaviconPreview] = useState(defaultFavicon);

  const [logoFile, setLogoFile] = useState(null);
  const [faviconFile, setFaviconFile] = useState(null);

  const handleLogoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedImage(URL.createObjectURL(file));
      setCropType("logo");
      setShowCropModal(true);
    }
  };

  const handleFaviconChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedImage(URL.createObjectURL(file));
      setCropType("favicon");
      setShowCropModal(true);
    }
  };
  const handleCropDone = (blob) => {
    if (cropType === "logo") {
      setLogoFile(blob);
      setImagePreview(URL.createObjectURL(blob));
    } else if (cropType === "favicon") {
      setFaviconFile(blob);
      setFaviconPreview(URL.createObjectURL(blob));
    }

    setShowCropModal(false); // Close modal
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    if (name === "cmobile") {
      // Allow only digits
      const numericValue = value.replace(/\D/g, "");

      // Limit to 10 digits
      if (numericValue.length > 10) return;

      // Check for repeated digits
      const isRepeated = /^(\d)\1{9}$/.test(numericValue);
      if (isRepeated) {
        setDetails((prev) => ({
          ...prev,
          [name]: numericValue,
        }));
        return;
      }

      setDetails((prev) => ({
        ...prev,
        [name]: numericValue,
      }));
    } else {
      setDetails((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const formData = new FormData();
    formData.append("name", details.name);
    formData.append("email", details.email);
    formData.append("cmobile", details.cmobile);
    formData.append("address", details.address);
    formData.append("gstn", details.gstn);
    // formData.append("locations", JSON.stringify(locations));
    formData.append("locationEnabled", locationEnabled);
    if (logoFile) {
      formData.append("clogo", logoFile);
    }
    if (faviconFile) {
      formData.append("cfavIcon", faviconFile);
    }

    try {
      const adminId = localStorage.getItem("adminId");
      const res = await axios.put(
        `${process.env.REACT_APP_BACKEND_URL}/admin/${adminId}`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );
      if (res.status === 200) {
        alert("Details updated successfully!");
        console.log("Success:", res.data);
      }
    } catch (err) {
      console.error("Error saving details:", err);
    }
  };

  return (
    <div className="row gy-4">
      <div className="col-lg-4"></div>
      <div className="col-lg-12">
        <div className="card h-100">
          <div className="card-body p-24">
            <ul
              className="nav border-gradient-tab nav-pills mb-20 d-inline-flex"
              id="pills-tab"
              role="tablist"
            >
              <li className="nav-item" role="presentation">
                <button
                  className="nav-link d-flex align-items-center px-24 active text-sm"
                  id="pills-edit-profile-tab"
                  data-bs-toggle="pill"
                  data-bs-target="#pills-edit-profile"
                  type="button"
                  role="tab"
                  aria-controls="pills-edit-profile"
                  aria-selected="true"
                >
                  Edit Profile
                </button>
              </li>
            </ul>
            <div className="tab-content" id="pills-tabContent">
              <div
                className="tab-pane fade show active"
                id="pills-edit-profile"
                role="tabpanel"
                aria-labelledby="pills-edit-profile-tab"
                tabIndex={0}
              >
                <div className="row">
                  {/* Logo Upload */}
                  <div className="col-12 col-md-6 mb-4">
                    <h6 className="text-sm text-primary-light mb-16">
                      Logo Image
                    </h6>
                    <div className="position-relative">
                      <input
                        type="file"
                        id="imageUpload"
                        accept=".png, .jpg, .jpeg"
                        hidden
                        onChange={handleLogoChange}
                      />
                      <label
                        htmlFor="imageUpload"
                        className="position-absolute bottom-0 end-0 z-1 cursor-pointer w-32-px h-32-px d-flex justify-content-center align-items-center bg-primary-50 text-primary-600 border border-primary-600 bg-hover-primary-100 text-lg rounded-circle"
                        style={{ marginRight: "10px", marginBottom: "10px" }}
                      >
                        <Icon icon="solar:camera-outline" className="icon" />
                      </label>

                      <div
                        className="w-100 border rounded"
                        style={{
                          height: "150px",
                          backgroundImage: `url(${imagePreview})`,
                          backgroundSize: "contain",
                          backgroundRepeat: "no-repeat",
                          backgroundPosition: "center",
                        }}
                      ></div>
                    </div>
                    <small className="text-muted d-block mt-2">
                      Recommended: 300x100 px | Max size: 1MB
                    </small>
                  </div>

                  {/* Favicon Upload */}
                  <div className="col-12 col-md-6 mb-4">
                    <h6 className="text-sm text-primary-light mb-16">
                      FavIcon Image
                    </h6>
                    <div className="position-relative">
                      <input
                        type="file"
                        id="imageUploadd"
                        accept=".png, .jpg, .jpeg"
                        hidden
                        onChange={handleFaviconChange}
                      />
                      <label
                        htmlFor="imageUploadd"
                        className="position-absolute bottom-0 end-0 z-1 cursor-pointer w-32-px h-32-px d-flex justify-content-center align-items-center bg-primary-50 text-primary-600 border border-primary-600 bg-hover-primary-100 text-lg rounded-circle"
                        style={{ marginRight: "10px", marginBottom: "10px" }}
                      >
                        <Icon icon="solar:camera-outline" className="icon" />
                      </label>

                      <div
                        className="w-  border rounded"
                        style={{
                          height: "150px",
                          backgroundImage: `url(${faviconPreview})`,
                          backgroundSize: "contain",
                          backgroundRepeat: "no-repeat",
                          backgroundPosition: "center",
                        }}
                      ></div>
                    </div>
                    <small className="text-muted d-block mt-2">
                      Recommended: 64x64 px | Max size: 500KB
                    </small>
                  </div>
                </div>

                {/* Upload Image End */}
                <form onSubmit={handleSubmit}>
                  <div className="row">
                    <div className="col-sm-6">
                      <div className="mb-20">
                        <label
                          htmlFor="name"
                          className="form-label fw-semibold text-primary-light text-sm mb-8"
                        >
                          Company Name
                          <span className="text-danger-600">*</span>
                        </label>
                        <input
                          type="text"
                          className="form-control radius-8"
                          name="name"
                          id="name"
                          value={details.name}
                          onChange={handleInputChange}
                          required
                          placeholder="Enter Company Name"
                        />
                      </div>
                    </div>
                    <div className="col-sm-6">
                      <div className="mb-20">
                        <label
                          htmlFor="email"
                          className="form-label fw-semibold text-primary-light text-sm mb-8"
                        >
                          Company Email{" "}
                          <span className="text-danger-600">*</span>
                        </label>
                        <input
                          type="email"
                          name="email"
                          className="form-control radius-8"
                          id="email"
                          value={details.email}
                          onChange={handleInputChange}
                          disabled
                          required
                          placeholder="Enter email address"
                        />
                      </div>
                    </div>
                    <div className="col-sm-6">
                      <div className="mb-20">
                        <label
                          htmlFor="number"
                          className="form-label fw-semibold text-primary-light text-sm mb-8"
                        >
                          Company Phone
                        </label>
                        <input
                          type="text"
                          className="form-control radius-8"
                          id="number"
                          name="cmobile"
                          value={details.cmobile}
                          onChange={handleInputChange}
                          required
                          placeholder="Enter phone number"
                          maxLength="10"
                        />
                        {/* Error Message */}
                        {details.cmobile &&
                          (details.cmobile.length !== 10 ||
                            /^(\d)\1{9}$/.test(details.cmobile)) && (
                            <small className="text-danger">
                              Enter a valid 10-digit mobile number
                            </small>
                          )}
                      </div>
                    </div>
                    <div className="col-sm-6">
                      <div className="mb-20">
                        <label
                          htmlFor="number"
                          className="form-label fw-semibold text-primary-light text-sm mb-8"
                        >
                          Company Address
                        </label>
                        <input
                          type="text"
                          className="form-control radius-8"
                          id="number"
                          name="address"
                          value={details.address}
                          onChange={handleInputChange}
                          placeholder="Enter Address"
                        />
                      </div>
                    </div>
                    <div className="col-sm-6">
                      <div className="mb-20">
                        <label
                          htmlFor="number"
                          className="form-label fw-semibold text-primary-light text-sm mb-8"
                        >
                          Company GST Number
                        </label>
                        <input
                          type="text"
                          className="form-control radius-8"
                          id="number"
                          value={details.gstn}
                          name="gstn"
                          onChange={handleInputChange}
                          placeholder="Enter GST Number"
                        />
                      </div>
                    </div>
                    {isProUser && (
                      <div className="col-sm-6 ">
                        <div className="mb-20">
                          <label className="form-label fw-semibold text-primary-light text-sm mb-8">
                            Company Gates List
                          </label>

                          <div className="d-flex align-items-center gap-3">
                            <select
                              className="form-select"
                              disabled={!locationEnabled}
                              onChange={handleLocationChange}
                            >
                              <option disabled selected>
                                Show gates
                              </option>
                              <option value="add">Add Gates</option>
                              {locations && locations.length > 0 ? (
                                locations.map((loc, i) => (
                                  <option key={i} value={loc}>
                                    {loc.name.toUpperCase()}
                                  </option>
                                ))
                              ) : (
                                <option disabled>No gates available</option>
                              )}
                            </select>

                            {/* <button
                            type="button"
                            className="btn btn-outline-primary btn-sm"
                            // onClick={() => setShowLocationModal(true)}
                            onClick={()=>navigate("/locations")}
                          >
                            + Add Location
                          </button> */}

                            {/* <div className="form-check form-switch ms-3">
                              <input
                                className="form-check-input"
                                type="checkbox"
                                checked={locationEnabled}
                                onChange={() =>
                                  setLocationEnabled((prev) => !prev)
                                }
                              />
                              <label className="form-check-label">
                                Enable/Disable
                              </label>
                            </div> */}
                             <div className="form-switch switch-primary d-flex align-items-center gap-2">
                            <input
                                className="form-check-input"
                                type="checkbox"
                                role="switch"
                                id="yes"
                                checked={locationEnabled}
                                onChange={() =>
                                  setLocationEnabled((prev) => !prev)
                                }
                            />
                            <label
                                className="form-check-label line-height-1 fw-medium text-secondary-light"
                                htmlFor="yes"
                            >
                                Enable/Disable
                            </label>
                        </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="d-flex align-items-center justify-content-center gap-3">
                    {/* <button
                      type="button"
                      className="border border-danger-600 bg-hover-danger-200 text-danger-600 text-sm px-56 py-11 radius-8"
                    >
                      Cancel
                    </button> */}
                    <button
                      type="submit"
                      className="btn btn-primary border border-primary-600 text-sm px-56 py-12 radius-8"
                    >
                      Save
                    </button>
                  </div>
                </form>
                {showCropModal && (
                  <CropModal
                    imageSrc={selectedImage}
                    cropType={cropType} // "logo" or "favicon"
                    onCropDone={handleCropDone}
                    onClose={() => {
                      setSelectedImage(null);
                      setShowCropModal(false);
                    }}
                  />
                )}

                {/* {showLocationModal && (
                  // <div className="modal-backdrop fade show">
                  <div className="modal d-block">
                    <div className="modal-dialog modal-dialog-centered">
                      <div className="modal-content p-4">
                        <div className="modal-header">
                          <h5 className="modal-title">Add New Location</h5>
                          <button
                            type="button"
                            className="btn-close"
                            onClick={() => setShowLocationModal(false)}
                          ></button>
                        </div>
                        <div className="modal-body">
                          <input
                            type="text"
                            className="form-control"
                            placeholder="Enter location name"
                            value={newLocation}
                            onChange={(e) => setNewLocation(e.target.value)}
                          />
                        </div>
                        <div className="modal-footer">
                          <button
                            className="btn btn-secondary"
                            onClick={() => setShowLocationModal(false)}
                          >
                            Cancel
                          </button>
                          <button
                            className="btn btn-primary"
                            onClick={() => {
                              if (newLocation.trim()) {
                                const updated = [
                                  ...locations,
                                  newLocation.trim(),
                                ];
                                setLocations(updated);
                                setNewLocation("");
                                setShowLocationModal(false);
                              }
                            }}
                          >
                            Add
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                  // </div>
                )} */}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ViewProfileLayer;
