import CameraAltIcon from "@mui/icons-material/CameraAlt";
import {
  Autocomplete,
  Avatar,
  Box,
  Button,
  CardContent,
  Checkbox,
  FormControl,
  FormControlLabel,
  FormGroup,
  FormHelperText,
  Grid,
  IconButton,
  InputLabel,
  MenuItem,
  Modal,
  Radio,
  RadioGroup,
  Select,
  TextField,
  Typography,
} from "@mui/material";
import axios from "axios";
import moment from "moment";
import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Webcam from "react-webcam";
import IMG from "../assets/login_image.png";
import Logo from "../assets/logo-light.png";
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL;

const Register = () => {
  const { companyId } = useParams();
  const [companyData, setCompanyData] = useState({});
  const adminId = companyData.adminId;
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    reason: "",
    department: "",
    personToMeet: "",
    date: "",
    timeFrom: "",
    timeTo: "",
    profilePhoto: null,
    file: null,
    documentType: "",
    organizerName: "",
    location: "",
    carryingBelongings: "",
    belongings: "",
  });

  const [open, setOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [departmentUsers, setDepartmentUsers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const webcamRef = useRef(null);
  const [webcamReady, setWebcamReady] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const navigate = useNavigate();
  const [errors, setErrors] = useState({});
  const [locations, setLocations] = useState([]);
  const [isLocationEnabled, setIsLocationEnabled] = useState(null);
  const [touched, setTouched] = useState({});
console.log(errors);

  // Use local date (not UTC) to avoid timezone mismatches when validating times
  const today = moment().format("YYYY-MM-DD");
  const visitReasons = [
    "Meeting",
    "Interview",
    "Delivery",
    "Maintenance",
    "Others",
  ];

  useEffect(() => {
    const fetchLocations = async () => {
      try {
        const response = await axios.get(
          `${BACKEND_URL}/api/location/?adminId=${adminId}`
        );

        if (response.status === 200) {
          setLocations(response.data);
        }
      } catch (error) {
        console.error("Error fetching locations", error.message);
      }
    };
    if (adminId) fetchLocations();
  }, [adminId]);

  useEffect(() => {
    const fetchCompanyDetails = async () => {
      try {
        const response = await axios.get(`${BACKEND_URL}/admin/${companyId}`);
        setCompanyData(response.data);
        // Cache for eBadge
        localStorage.setItem("CompanyName", response.data.companyName);
        if (companyId) {
          localStorage.setItem("CompanyId", companyId);
        }
        setIsLocationEnabled(response.data.locationEnabled);
      } catch (error) {
        console.error("Error fetching company details:", error);
      }
    };

    fetchCompanyDetails();
  }, [companyId]);

  useEffect(() => {
    if (adminId) {
      axios
        .get(`${BACKEND_URL}/api/deptUser/?adminId=${adminId}`)
        .then(({ data }) => {
          setDepartmentUsers(data.deptUsers);
          setFilteredUsers(data.deptUsers);
        })
        .catch(console.error);
    }
  }, [adminId]);

  useEffect(() => {
    if (adminId) {
      axios
        .get(`${BACKEND_URL}/api/department/?adminId=${adminId}`)
        .then(({ data }) => {
          setDepartments(data);
        })
        .catch(console.error);
    }
  }, [adminId]);

  // Validate time fields whenever date or time values change
  useEffect(() => {
    validateTimeFields();
  }, [formData.date, formData.timeFrom, formData.timeTo]);

  const validateTimeFields = () => {
    const newErrors = { ...errors };
    const now = moment();
    const minFuture = moment(now).add(1, "minute"); // next minute
    const selectedDate = formData.date || today; // default to today if not selected yet

    // Normalize comparisons using moment for exact minute-level checks
    const parseTime = (timeStr) => (timeStr ? moment(`${selectedDate} ${timeStr}`, "YYYY-MM-DD HH:mm") : null);

    const timeFromMoment = parseTime(formData.timeFrom);
    const timeToMoment = parseTime(formData.timeTo);

    // Validate timeFrom: must be at least 1 minute in the future if date is today
    if (timeFromMoment) {
      if (selectedDate === today && timeFromMoment.isSameOrBefore(minFuture)) {
        newErrors.timeFrom = "Start time must be at least 1 minute from now";
      } else if (newErrors.timeFrom) {
        delete newErrors.timeFrom;
      }
    }

    // Validate timeTo: must be at least 1 minute in the future if date is today
    if (timeToMoment) {
      if (selectedDate === today && timeToMoment.isSameOrBefore(minFuture)) {
        newErrors.timeTo = "End time must be at least 1 minute from now";
      } else if (newErrors.timeTo && newErrors.timeTo === "End time must be at least 1 minute from now") {
        delete newErrors.timeTo;
      }

      // End must be after start
      if (timeFromMoment && timeToMoment.isSameOrBefore(timeFromMoment)) {
        newErrors.timeTo = "End time must be after start time";
      } else if (newErrors.timeTo && newErrors.timeTo === "End time must be after start time") {
        delete newErrors.timeTo;
      }
    }

    setErrors(newErrors);
  };

  const handleBlur = (field) => {
    setTouched({ ...touched, [field]: true });
    
    // Validate the field when it loses focus
    if (formData[field] !== "" && field in errors) {
      validateField(field, formData[field]);
    }
  };

  const validateField = (name, value) => {
    let error = "";
    
    switch (name) {
      case "name":
        if (!value.trim()) error = "Name is required";
        else if (!/^[a-zA-Z\s]+$/.test(value)) error = "Name can only contain letters and spaces";
        break;
      case "email":
        if (!value) error = "Email is required";
        else if (!isValidEmail(value)) error = "Invalid email format";
        break;
      case "phone":
        if (!value) error = "Phone number is required";
        else if (!/^[6-9][0-9]{9}$/.test(value)) error = "Invalid phone number! Must be 10 digits and start with 6-9";
        break;
      case "organizerName":
        if (!value.trim()) error = "Organization name is required";
        break;
      case "reason":
        if (!value.trim()) error = "Purpose of visit is required";
        break;
      case "department":
        if (!value) error = "Department is required";
        break;
      case "personToMeet":
        if (!value) error = "Person to meet is required";
        break;
      case "documentType":
        if (!value) error = "Document type is required";
        break;
      case "file":
        if (!value) error = "Document file is required";
        break;
      case "date":
        if (!value) error = "Date is required";
        else if (value < today) error = "You cannot select a past date";
        break;
      case "timeFrom":
        if (!value) error = "Start time is required";
        break;
      case "timeTo":
        if (!value) error = "End time is required";
        break;
      case "location":
        if (isLocationEnabled && !value) error = "Gate selection is required";
        break;
      case "carryingBelongings":
        if (!value) error = "Please select an option";
        break;
      case "belongings":
        if (formData.carryingBelongings === "yes" && !value.trim()) {
          error = "Please specify your belongings";
        }
        break;
      default:
        break;
    }
    
    if (error) {
      setErrors({ ...errors, [name]: error });
    } else if (errors[name]) {
      const newErrors = { ...errors };
      delete newErrors[name];
      setErrors(newErrors);
    }
    
    return !error;
  };

  const handleChange = ({ target: { name, value } }) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
    
    // Validate field as user types (for certain fields)
    if (touched[name] || ["email", "phone"].includes(name)) {
      validateField(name, value);
    }
    
    if (name === "department") {
      const usersInDept = departmentUsers.filter((user) => user.dept === value);
      setFilteredUsers(usersInDept);
      setFormData((prev) => ({ ...prev, department: value, personToMeet: "" }));
    } else if (name === "personToMeet") {
      const selectedUser = departmentUsers.find((user) => user._id === value);
      if (selectedUser) {
        setFormData((prev) => ({
          ...prev,
          personToMeet: selectedUser._id,
          department: selectedUser.dept,
        }));
      }
    } else if (name === "carryingBelongings") {
      if (value === "no") {
        setFormData((prev) => ({ ...prev, belongings: "" }));
        if (errors.belongings) {
          const newErrors = { ...errors };
          delete newErrors.belongings;
          setErrors(newErrors);
        }
      }
    } else if (name === "date") {
      // When date changes, validate time fields
      setTimeout(validateTimeFields, 100);
    }
  };

  const handleCheckboxChange = (event) => {
    setAgreed(event.target.checked);
    if (errors.agreed) {
      const newErrors = { ...errors };
      delete newErrors.agreed;
      setErrors(newErrors);
    }
  };

  const isValidEmail = (email) => {
    const emailRegex =
      /^[a-zA-Z0-9._%+-]+[a-zA-Z0-9]@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return emailRegex.test(email);
  };

  const isFormValid = () => {
    const requiredFields = [
      "name",
      "email",
      "phone",
      "reason",
      "department",
      "personToMeet",
      "date",
      "timeFrom",
      "timeTo",
      "organizerName",
      "documentType",
      "file",
    ];

    if (isLocationEnabled) requiredFields.push("location");
    if (!formData.profilePhoto) return false;
    if (!agreed) return false;
    if (formData.carryingBelongings === "yes" && !formData.belongings.trim()) return false;
    if (Object.keys(errors).length > 0) return false; // Prevent submission when there are errors

    return requiredFields.every((field) => formData[field]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    // Mark all fields as touched to show all errors
    const allFields = {
      name: true,
      email: true,
      phone: true,
      reason: true,
      department: true,
      personToMeet: true,
      date: true,
      timeFrom: true,
      timeTo: true,
      organizerName: true,
      documentType: true,
      location: true,
      carryingBelongings: true,
      belongings: true,
    };
    setTouched(allFields);

    // Validate all fields
    const newErrors = {};
    Object.keys(allFields).forEach((field) => {
      if (!validateField(field, formData[field])) {
        newErrors[field] = errors[field];
      }
    });

    // Ensure file presence explicitly for backend requirement
    if (!formData.file) {
      newErrors.file = "Document file is required";
    }

    // Validate time fields specifically
    validateTimeFields();

    if (!formData.profilePhoto) {
      newErrors.profilePhoto = "Profile photo is required";
    }

    if (!agreed) {
      newErrors.agreed = "You must agree to the terms and conditions";
    }

    // Check if there are any errors (including time validation errors)
    const allErrors = { ...newErrors, ...errors };
    if (Object.keys(allErrors).length > 0) {
      setErrors(allErrors);
      setIsSubmitting(false);

      // Scroll to the first error
      const firstErrorField = Object.keys(allErrors)[0];
      const element = document.querySelector(`[name="${firstErrorField}"]`);
      if (element) {
        element.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      return;
    }

    // Indicate submitting and navigate immediately for a faster UX
    setIsSubmitting(true);
    navigate("/waiting");

    try {
      // Compress images client-side to speed up upload (keeps quality reasonable)
      const compressImage = (file, maxWidth = 800, maxHeight = 800, quality = 0.7) =>
        new Promise((resolve) => {
          if (!(file instanceof File) || !file.type?.startsWith("image/")) {
            resolve(file);
            return;
          }
          const reader = new FileReader();
          reader.onload = () => {
            const img = new Image();
            img.onload = () => {
              const canvas = document.createElement("canvas");
              let { width, height } = img;
              const ratio = Math.min(maxWidth / width, maxHeight / height, 1);
              width = Math.round(width * ratio);
              height = Math.round(height * ratio);
              canvas.width = width;
              canvas.height = height;
              const ctx = canvas.getContext("2d");
              ctx.drawImage(img, 0, 0, width, height);
              canvas.toBlob(
                (blob) => {
                  if (!blob) return resolve(file);
                  const baseName = file.name?.replace(/\.(png|jpg|jpeg)$/i, "") || "image";
                  resolve(new File([blob], `${baseName}.jpg`, { type: "image/jpeg" }));
                },
                "image/jpeg",
                quality
              );
            };
            img.onerror = () => resolve(file);
            img.src = reader.result;
          };
          reader.onerror = () => resolve(file);
          reader.readAsDataURL(file);
        });

      const formDataToSend = new FormData();
      const dataEntries = { ...formData };

      if (dataEntries.profilePhoto && dataEntries.profilePhoto.type?.startsWith("image/")) {
        dataEntries.profilePhoto = await compressImage(dataEntries.profilePhoto);
      }
      if (dataEntries.file && dataEntries.file.type?.startsWith("image/")) {
        dataEntries.file = await compressImage(dataEntries.file);
      }

      Object.entries(dataEntries).forEach(([key, value]) => {
        if (value !== null && value !== undefined && value !== "") {
          formDataToSend.append(key, value);
        }
      });
      formDataToSend.append("cid", companyId);

      const { data } = await axios.post(
        `${BACKEND_URL}/api/form/submit`,
        formDataToSend,
        {
          headers: { "Content-Type": "multipart/form-data" },
          timeout: 20000, // fail fast if backend is too slow
        }
      );

      // Store identifiers for the waiting page to start polling
      localStorage.setItem("formId", data.form._id);
      localStorage.setItem("CompanyId", data.form.cid);
    } catch (error) {
      const serverMsg = error?.response?.data?.message || error?.message || "Unknown error";
      console.error("Form submission failed:", serverMsg);
      // Optionally signal waiting page something went wrong
      localStorage.setItem("submissionError", "1");
      localStorage.setItem("submissionErrorMsg", serverMsg);
    } finally {
      // No setState here because component may be unmounted after navigation
    }
  };

  const openCamera = () => setOpen(true);
  const closeCamera = () => {
    setOpen(false);
    setWebcamReady(false);
  };

  const captureProfilePhoto = () => {
    if (!webcamRef.current) return;

    const profilePhotoSrc = webcamRef.current.getScreenshot();
    if (!profilePhotoSrc) {
      // No frame captured yet; show a user-friendly error
      setErrors({ ...errors, profilePhoto: "Unable to capture image. Please allow camera access and try again." });
      return;
    }

    try {
      const base64 = profilePhotoSrc.split(",")[1];
      if (!base64) throw new Error("Invalid image data");

      const byteChars = atob(base64);
      const byteNumbers = new Array(byteChars.length);
      for (let i = 0; i < byteChars.length; i++) {
        byteNumbers[i] = byteChars.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);

      const imageFile = new File([byteArray], `profile-${Date.now()}.png`, {
        type: "image/png",
      });

      setFormData((prev) => ({ ...prev, profilePhoto: imageFile }));

      if (errors.profilePhoto) {
        const newErrors = { ...errors };
        delete newErrors.profilePhoto;
        setErrors(newErrors);
      }

      closeCamera();
    } catch (e) {
      setErrors({ ...errors, profilePhoto: "Failed to process image. Please try again." });
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const allowedTypes = [
        "image/png",
        "image/jpeg",
        "image/jpg",
        "application/pdf",
      ];

      if (!allowedTypes.includes(file.type)) {
        setErrors({...errors, file: "Invalid file type! Please upload a PNG, JPEG, JPG, or PDF file."});
        e.target.value = "";
        return;
      }

      setFormData((prev) => ({ ...prev, file }));
      
      if (errors.file) {
        const newErrors = { ...errors };
        delete newErrors.file;
        setErrors(newErrors);
      }
    }
  };

  return (
    <>
      <Grid
        container
        justifyContent="center"
        alignItems="center"
        sx={{ minHeight: "100vh" }}
      >
        <Box
          sx={{
            position: "absolute",
            top: 50,
            left: 50,
            display: { xs: "none", sm: "none", md: "none", lg: "none" },
          }}
        >
          {companyData.clogo ? (
            <img
              src={companyData.clogo}
              alt="Company Logo"
              style={{
                width: "168px",
                height: "40px",
                padding: "10px",
                backgroundColor: "GrayText",
              }}
            />
          ) : (
            <img
              src={Logo}
              alt="Company Logo"
              style={{
                width: "168px",
                height: "40px",
              }}
            />
          )}
        </Box>

        <Grid
          item
          xs={12}
          sm={10}
          md={8}
          lg={6}
          sx={{
            display: { xs: "none", sm: "none", md: "none", lg: "block" },
            alignSelf: "center",
          }}
        >
          <Box sx={{ textAlign: "center" }}>
            <img
              src={IMG}
              alt="Registration"
              style={{
                width: "100%",
                height: "auto",
                objectFit: "contain",
              }}
            />
          </Box>
        </Grid>

        <Grid item xs={12} sm={10} md={8} lg={6} xl={5}>
          <CardContent>
            <Grid
              item
              xs={12}
              sx={{ textAlign: "center", mb: 2 }}
              style={{
                background: "linear-gradient(to right, rgb(113 102 253), rgb(41 192 230))",
                borderRadius: "15px",
                height: "200px",
                position: "relative",
              }}
            >
              <Box
                style={{
                  paddingTop: "20px",
                  marginBottom: "10px",
                }}
              >
                {companyData.clogo ? (
                  <img
                    src={companyData.clogo}
                    alt="Company Logo"
                    style={{
                      width: "168px",
                      height: "40px",
                    }}
                  />
                ) : (
                  <img
                    src={Logo}
                    alt="Company Logo"
                    style={{
                      width: "168px",
                      height: "40px",
                    }}
                  />
                )}
              </Box>

              <Typography
                variant="h4"
                fontWeight="bold"
                style={{
                  fontSize: "24px",
                  fontFamily: "sans-serif",
                  color: "white",
                  marginBottom: "5px",
                }}
              >
                Visitor Registration
              </Typography>
              <Typography
                variant="h6"
                fontWeight="bold"
                style={{
                  fontSize: "12px",
                  color: "white",
                  marginBottom: "10px",
                }}
              >
                Fill out a form to generate a QR code for access
              </Typography>
            </Grid>
            <Grid container spacing={0}>
              {/* Profile Photo */}
              <Grid
                item
                xs={12}
                sx={{ textAlign: "center", paddingBottom: "1vh" }}
                style={{
                  position: "relative",
                  bottom: "85px",
                  marginBottom: "-75px",
                }}
              >
                <IconButton onClick={openCamera}>
                  <Avatar
                    src={
                      formData.profilePhoto &&
                      URL.createObjectURL(formData.profilePhoto)
                    }
                    sx={{
                      width: 120,
                      height: 120,
                      boxShadow: 2,
                      border: "3px solid rgba(25, 210, 145, 0.8)",
                      bgcolor: "grey.300",
                    }}
                  >
                    {!formData.profilePhoto && <CameraAltIcon />}
                  </Avatar>
                </IconButton>
                <Box mt={1}>
                  <input
                    id="profileUpload"
                    type="file"
                    accept="image/png, image/jpeg, image/jpg"
                    style={{ display: "none" }}
                    onChange={(e) => {
                      const file = e.target.files && e.target.files[0];
                      if (!file) return;
                      const allowedTypes = ["image/png", "image/jpeg", "image/jpg"];
                      if (!allowedTypes.includes(file.type)) {
                        setErrors({ ...errors, profilePhoto: "Invalid image type! Please upload a PNG or JPEG." });
                        e.target.value = "";
                        return;
                      }
                      setFormData((prev) => ({ ...prev, profilePhoto: file }));
                      if (errors.profilePhoto) {
                        const newErrors = { ...errors };
                        delete newErrors.profilePhoto;
                        setErrors(newErrors);
                      }
                    }}
                  />
                  <Button
                    variant="outlined"
                    size="small"
                    onClick={() => document.getElementById("profileUpload").click()}
                  >
                    Upload from device
                  </Button>
                </Box>
                <Typography
                  variant="h6"
                  color="#333159"
                  fontWeight={600}
                  fontSize="12px"
                >
                  Upload Profile Photo
                </Typography>
                {errors.profilePhoto && (
                  <Typography color="error" fontSize="12px" mt={1}>
                    {errors.profilePhoto}
                  </Typography>
                )}
              </Grid>

              {/* Two Column Layout */}
              <Grid
                container
                spacing={3}
                sx={{
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                {/* Right Section with Fields */}
                <Grid item xs={12} md={12} lg={12} xl={12}>
                  <Grid container spacing={2}>
                    {/* Section 1 */}
                    <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                      <TextField
                        fullWidth
                        label="Name"
                        name="name"
                        variant="outlined"
                        placeholder="Enter Your name"
                        value={formData.name}
                        onChange={(e) => {
                          const validName = e.target.value.replace(/[^a-zA-Z\s]/g, "");
                          handleChange({
                            target: { name: "name", value: validName },
                          });
                        }}
                        onBlur={() => handleBlur("name")}
                        required
                        type="text"
                        error={touched.name && !!errors.name}
                        helperText={touched.name && errors.name}
                      />
                    </Grid>

                    <Grid item xs={12} sm={6} lg={6} xl={6}>
                      <TextField
                        fullWidth
                        label="Email"
                        name="email"
                        variant="outlined"
                        placeholder="Enter your email"
                        value={formData.email}
                        onChange={(e) => {
                          const inputValue = e.target.value.toLowerCase().trim();
                          handleChange({
                            target: { name: "email", value: inputValue },
                          });
                        }}
                        onBlur={() => handleBlur("email")}
                        required
                        type="email"
                        error={touched.email && !!errors.email}
                        helperText={touched.email && errors.email}
                      />
                    </Grid>

                    <Grid item xs={12} sm={6} lg={6} xl={6}>
                      <TextField
                        fullWidth
                        label="Organization Name"
                        name="organizerName"
                        variant="outlined"
                        placeholder="Enter organizer name"
                        value={formData.organizerName}
                        onChange={handleChange}
                        onBlur={() => handleBlur("organizerName")}
                        required
                        error={touched.organizerName && !!errors.organizerName}
                        helperText={touched.organizerName && errors.organizerName}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6} lg={6} xl={6}>
                      <TextField
                        fullWidth
                        label="Phone"
                        name="phone"
                        variant="outlined"
                        placeholder="9876543210"
                        value={formData.phone}
                        onChange={(e) => {
                          const inputValue = e.target.value.replace(/\D/g, "");
                          if (inputValue.length > 10) return;
                          handleChange({
                            target: { name: "phone", value: inputValue },
                          });
                        }}
                        onBlur={() => handleBlur("phone")}
                        required
                        type="tel"
                        inputProps={{
                          pattern: "^[6-9][0-9]{9}$",
                          maxLength: 10,
                        }}
                        error={touched.phone && !!errors.phone}
                        helperText={touched.phone && errors.phone}
                      />
                    </Grid>

                    <Grid item xs={12} sm={6} lg={6} xl={6}>
                      <Autocomplete
                        freeSolo
                        options={visitReasons}
                        value={formData.reason}
                        onChange={(event, newValue) => {
                          handleChange({
                            target: { name: "reason", value: newValue || "" },
                          });
                        }}
                        onInputChange={(event, newInputValue) => {
                          handleChange({
                            target: { name: "reason", value: newInputValue },
                          });
                        }}
                        onBlur={() => handleBlur("reason")}
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            label="Purpose of Visit"
                            required
                            fullWidth
                            error={touched.reason && !!errors.reason}
                            helperText={touched.reason && errors.reason}
                          />
                        )}
                      />
                    </Grid>

                    <Grid item xs={12} sm={6} lg={6} xl={6}>
                      <FormControl 
                        fullWidth 
                        required
                        error={touched.personToMeet && !!errors.personToMeet}
                      >
                        <Autocomplete
                          options={filteredUsers}
                          getOptionLabel={(option) => option.name}
                          value={
                            filteredUsers.find(
                              (user) => user._id === formData.personToMeet
                            ) || null
                          }
                          onChange={(event, newValue) => {
                            handleChange({
                              target: {
                                name: "personToMeet",
                                value: newValue ? newValue._id : "",
                              },
                            });
                          }}
                          onBlur={() => handleBlur("personToMeet")}
                          renderInput={(params) => (
                            <TextField
                              {...params}
                              label="Person to Meet"
                              required
                              error={touched.personToMeet && !!errors.personToMeet}
                              helperText={touched.personToMeet && errors.personToMeet}
                            />
                          )}
                          isOptionEqualToValue={(option, value) =>
                            option._id === value._id
                          }
                        />
                      </FormControl>
                    </Grid>

                    <Grid item xs={12} sm={6} lg={6} xl={6}>
                      <FormControl 
                        fullWidth 
                        required
                        error={touched.department && !!errors.department}
                      >
                        <Autocomplete
                          options={departments}
                          getOptionLabel={(option) => option.name.toUpperCase()}
                          value={
                            departments.find(
                              (dept) => dept._id === formData.department
                            ) || null
                          }
                          onChange={(event, newValue) => {
                            handleChange({
                              target: {
                                name: "department",
                                value: newValue ? newValue._id : "",
                              },
                            });
                          }}
                          onBlur={() => handleBlur("department")}
                          renderInput={(params) => (
                            <TextField
                              {...params}
                              label="Department"
                              required
                              error={touched.department && !!errors.department}
                              helperText={touched.department && errors.department}
                            />
                          )}
                          isOptionEqualToValue={(option, value) =>
                            option._id === value._id
                          }
                        />
                      </FormControl>
                    </Grid>

                    <Grid item xs={12} sm={6} lg={6} xl={6}>
                      <FormControl 
                        fullWidth 
                        required
                        error={touched.documentType && !!errors.documentType}
                      >
                        <InputLabel>Document Type</InputLabel>
                        <Select
                          name="documentType"
                          label="Document Type"
                          value={formData.documentType || ""}
                          onChange={handleChange}
                          onBlur={() => handleBlur("documentType")}
                        >
                          <MenuItem value="" disabled>Select Document Type</MenuItem>
                          <MenuItem value="aadhar">Aadhar</MenuItem>
                          <MenuItem value="pan">Pan Card</MenuItem>
                          <MenuItem value="dl">Driving License</MenuItem>
                          <MenuItem value="visa">Visa</MenuItem>
                          <MenuItem value="passport">Passport</MenuItem>
                        </Select>
                        {touched.documentType && errors.documentType && (
                          <FormHelperText error>{errors.documentType}</FormHelperText>
                        )}
                      </FormControl>
                    </Grid>

                    <Grid item xs={12} sm={6} lg={6} xl={6}>
                      <TextField
                        fullWidth
                        label="Upload Govt ID"
                        variant="outlined"
                        type="file"
                        onChange={handleFileChange}
                        accept="image/png, image/jpeg, image/jpg, application/pdf"
                        InputLabelProps={{ shrink: true }}
                        required
                        error={!!errors.file}
                        helperText={errors.file}
                      />
                    </Grid>

                    <Grid item xs={12} sm={6} lg={6} xl={6}>
                      <TextField
                        fullWidth
                        label="Visiting Date"
                        name="date"
                        variant="outlined"
                        type="date"
                        value={formData.date}
                        onChange={handleChange}
                        onBlur={() => handleBlur("date")}
                        InputLabelProps={{ shrink: true }}
                        inputProps={{
                          min: today,
                          max: "2100-12-31",
                        }}
                        required
                        error={touched.date && !!errors.date}
                        helperText={touched.date && errors.date}
                      />
                    </Grid>

                    <Grid item xs={12} sm={6} lg={6} xl={6}>
                      <TextField
                        fullWidth
                        label="Time From"
                        name="timeFrom"
                        variant="outlined"
                        type="time"
                        value={formData.timeFrom}
                        onChange={handleChange}
                        onBlur={() => handleBlur("timeFrom")}
                        InputLabelProps={{ shrink: true }}
                        required
                        error={!!errors.timeFrom}
                        helperText={errors.timeFrom}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6} lg={6} xl={6}>
                      <TextField
                        fullWidth
                        label="Time To"
                        name="timeTo"
                        variant="outlined"
                        type="time"
                        value={formData.timeTo}
                        onChange={handleChange}
                        onBlur={() => handleBlur("timeTo")}
                        InputLabelProps={{ shrink: true }}
                        required
                        error={!!errors.timeTo}
                        helperText={errors.timeTo}
                      />
                    </Grid>
                    {isLocationEnabled && (
                      <Grid item xs={12} sm={6} lg={6} xl={6}>
                        <FormControl 
                          fullWidth
                          error={touched.location && !!errors.location}
                        >
                          <InputLabel>Entry Gate</InputLabel>
                          <Select
                            name="location"
                            label="Location"
                            value={formData.location || ""}
                            onChange={handleChange}
                            onBlur={() => handleBlur("location")}
                          >
                            <MenuItem value="" disabled>Select Gate</MenuItem>
                            {locations.length > 0 &&
                              locations.map((loc) => (
                                <MenuItem key={loc._id} value={loc.name}>
                                  {loc.name.toUpperCase()}
                                </MenuItem>
                              ))}
                          </Select>
                          {touched.location && errors.location && (
                            <FormHelperText error>{errors.location}</FormHelperText>
                          )}
                        </FormControl>
                      </Grid>
                    )}
                  </Grid>
                  <Grid item xs={12} sm={12} lg={12} xl={12}>
                    <Grid>
                      <Box display="flex" alignItems="center" gap={2} mt={2}>
                        <Typography>
                          Are you carrying any personal belongings?
                        </Typography>

                        <RadioGroup
                          row
                          name="carryingBelongings"
                          value={formData.carryingBelongings || ""}
                          onChange={handleChange}
                          onBlur={() => handleBlur("carryingBelongings")}
                        >
                          <FormControlLabel
                            value="yes"
                            control={<Radio />}
                            label="Yes"
                          />
                          <FormControlLabel
                            value="no"
                            control={<Radio />}
                            label="No"
                          />
                        </RadioGroup>
                      </Box>
                      {touched.carryingBelongings && errors.carryingBelongings && (
                        <FormHelperText sx={{ color: "red", ml: 2 }}>
                          {errors.carryingBelongings}
                        </FormHelperText>
                      )}
                    </Grid>

                    {formData.carryingBelongings === "yes" && (
                      <TextField
                        fullWidth
                        label="Please specify your belongings"
                        name="belongings"
                        variant="outlined"
                        value={formData.belongings || ""}
                        onChange={handleChange}
                        onBlur={() => handleBlur("belongings")}
                        required
                        sx={{ mt: 2 }}
                        error={touched.belongings && !!errors.belongings}
                        helperText={touched.belongings && errors.belongings}
                      />
                    )}
                  </Grid>
                </Grid>
              </Grid>

              <Grid>
                <FormGroup sx={{ mt: 2 }}>
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={agreed}
                        onChange={handleCheckboxChange}
                        required
                      />
                    }
                    label={
                      <span>
                        I agree to{" "}
                        <a
                          href="/terms"
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{
                            color: "primary",
                            textDecoration: "underline",
                            cursor: "pointer",
                          }}
                        >
                          terms & conditions
                        </a>
                      </span>
                    }
                  />
                  {errors.agreed && (
                    <FormHelperText sx={{ color: "red", ml: 2 }}>
                      {errors.agreed}
                    </FormHelperText>
                  )}
                </FormGroup>
              </Grid>

              {/* Error Message */}
              {errorMessage && (
                <Typography color="error" variant="body2" sx={{ mt: 2 }}>
                  {errorMessage}
                </Typography>
              )}

              {/* Submit Button */}
              <Grid container justifyContent="center" sx={{ mt: 3 }}>
                <Button
                  fullWidth
                  type="submit"
                  variant="contained"
                  color="primary"
                  disabled={isSubmitting || !isFormValid()}
                  onClick={handleSubmit}
                >
                  {isSubmitting ? "Submitting..." : "Submit"}
                </Button>
              </Grid>
            </Grid>
          </CardContent>
        </Grid>

        {/* Webcam Modal */}
        <Modal open={open} onClose={closeCamera}>
          <Box
            sx={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              width: 400,
              height: 400,
              bgcolor: "white",
              boxShadow: 4,
              p: 2,
              textAlign: "center",
              borderRadius: 2,
            }}
          >
            <Webcam
              ref={webcamRef}
              screenshotFormat="image/png"
              onUserMedia={() => setWebcamReady(true)}
              onUserMediaError={() => setWebcamReady(false)}
              videoConstraints={{ facingMode: "user" }}
              style={{ width: "100%", height: "85%", borderRadius: "8px" }}
            />
            <Box
              sx={{ mt: 2, display: "flex", justifyContent: "space-around" }}
            >
              <Button
                variant="contained"
                color="primary"
                onClick={captureProfilePhoto}
                disabled={!webcamReady}
                title={webcamReady ? "" : "Waiting for camera..."}
              >
                Capture
              </Button>
              <Button variant="outlined" color="error" onClick={closeCamera}>
                Cancel
              </Button>
            </Box>
          </Box>
        </Modal>
      </Grid>
    </>
  );
};

export default Register;