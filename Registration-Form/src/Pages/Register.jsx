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
    // gate: "",
    profilePhoto: null,
    file: null,
    documentType: "",
    organizerName: "",
    // documentNumber: "",
    location: "",
    carryingBelongings: "",
    belongings: "",
  });
  console.log(formData.carryingBelongings);

  const [open, setOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [departmentUsers, setDepartmentUsers] = useState([]);
  const [departments, setDepartments] = useState([]);
  // const [selectedGate, setSelectedGate] = useState("");
  const webcamRef = useRef(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const navigate = useNavigate();
  const [errors, setErrors] = useState({ profilePhoto: "Please capture your profile picture." });
  const [locations, setLocations] = useState([]);
  const [isLocationEnabled, setIsLocationEnabled] = useState(null);

  const today = new Date().toISOString().split("T")[0];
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
    fetchLocations();
  }, [adminId]);
  useEffect(() => {
    const fetchCompanyDetails = async () => {
      try {
        const response = await axios.get(`${BACKEND_URL}/admin/${companyId}`);
        setCompanyData(response.data);
        setIsLocationEnabled(response.data.locationEnabled);
      } catch (error) {
        console.error("Error fetching company details:", error);
      }
    };

    fetchCompanyDetails();
  }, [companyId]);

  useEffect(() => {
    axios
      .get(`${BACKEND_URL}/api/deptUser/?adminId=${adminId}`)
      .then(({ data }) => {
        setDepartmentUsers(data.deptUsers);
        setFilteredUsers(data.deptUsers);
      })
      .catch(console.error);
  }, [adminId]);

  useEffect(() => {
    axios
      .get(`${BACKEND_URL}/api/department/?adminId=${adminId}`)
      .then(({ data }) => {
        setDepartments(data);
      })
      .catch(console.error);
  }, [adminId]);

  const handleChange = ({ target: { name, value } }) => {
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
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
      setErrors((prevErrors) => ({ ...prevErrors, [name]: "" }));
    }
  };
  const handleCheckboxChange = (event) => {
    setAgreed(event.target.checked);
  };
  // const handleGateSelection = (gate) => {
  //   setSelectedGate(gate);
  //   setFormData((prev) => ({ ...prev, gate }));
  // };

  const handleFileChange = (e) =>
    setFormData((prev) => ({ ...prev, file: e.target.files[0] }));
  const openCamera = () => setOpen(true),
    closeCamera = () => setOpen(false);

  const captureProfilePhoto = () => {
    if (webcamRef.current) {
      const profilePhotoSrc = webcamRef.current.getScreenshot();
      const imageFile = new File(
        [
          new Uint8Array(
            atob(profilePhotoSrc.split(",")[1])
              .split("")
              .map((c) => c.charCodeAt(0))
          ),
        ],
        `profile-${Date.now()}.png`,
        { type: "image/png" }
      );
      setFormData((prev) => ({ ...prev, profilePhoto: imageFile }));
      setErrors((prev) => ({ ...prev, profilePhoto: "" }));
      closeCamera();
    }
  };
  const isValidEmail = (email) => {
    const emailRegex =
      /^[a-zA-Z0-9._%+-]+[a-zA-Z0-9]@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return emailRegex.test(email);
  };

  // Add this inside your component, above handleSubmit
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
    ];

    if (isLocationEnabled) {
      requiredFields.push("location");
    }
    requiredFields.push("profilePhoto");
    requiredFields.push("file");

    return requiredFields.every((field) => formData[field]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return; // Prevent multiple clicks

    setIsSubmitting(true); // Disable button
    const newErrors = {};
    if (!companyId) {
      newErrors.cid = "Invalid or missing CID.";
    }

    if (!isValidEmail(formData.email)) {
      newErrors.email = "Invalid email format.";
    }

    if (!/^[6-9][0-9]{9}$/.test(formData.phone)) {
      newErrors.phone =
        "Invalid phone number! Must be 10 digits and start with 6-9.";
    }

    if (!agreed) {
      newErrors.agreed = "You must agree to the terms and conditions.";
    }
    if (!formData.profilePhoto) {
      newErrors.profilePhoto = "Please capture your profile picture.";
    }

    // const patterns = {
    //   aadhar: /^\d{12}$/,
    //   pan: /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/,
    //   dl: /^[A-Z]{2}\d{2} \d{11}$/,
    //   visa: /^[A-Z0-9]{6,9}$/,
    //   passport: /^[A-PR-WY][1-9]\d\s?\d{4}[1-9]$/,
    // };

    // const { documentType, documentNumber } = formData;
    // const pattern = patterns[documentType];

    // if (documentType && pattern && !pattern.test(documentNumber)) {
    //   newErrors.documentNumber = `Invalid ${documentType} number format.`;
    // }

    // ✅ Only validate location if it's enabled
    if (isLocationEnabled && !formData.location) {
      newErrors.location = "Gate is required.";
    }
    if (!formData.carryingBelongings) {
      newErrors.carryingBelongings = "Please select any one option ";
    }
 
    console.log("Errors:", newErrors); // ✅ Log errors
    console.log(Object.keys(newErrors).length > 0);
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      setIsSubmitting(false);
      return;
    }

    // Clear errors
    setErrors({});
    try {
      const formDataToSend = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        // ✅ Append only non-empty fields
        if (value !== null && value !== undefined && value !== "") {
          formDataToSend.append(key, value);
        }
      });
      formDataToSend.append("cid", companyId); // ✅ Include CID in the form data

      const { data } = await axios.post(
        `${BACKEND_URL}/api/form/submit`,
        formDataToSend,
        {
          headers: { "Content-Type": "multipart/form-data" },
        }
      );

      localStorage.setItem("formId", data.form._id);
      localStorage.setItem("CompanyId", data.form.cid);
      alert("Registration successful!");

      setFormData({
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
        // docuementNumber: "",
        organizerName: "",
        location: "",
        belongings: "",
      });

      navigate("/waiting");
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message ||
          "Form submission failed. Please try again."
      );
    } finally {
      setIsSubmitting(false); // ✅ Always re-enable button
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
          {/* <img
            src={companyData.clogo}
            alt="BZ Security Logo"
            style={{
              width: "150px",
              height: "auto",
            }}
          /> */}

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
          {/* <Card > */}
          <CardContent>
            <Grid
              item
              xs={12}
              sx={{ textAlign: "center", mb: 2 }}
              style={{
                // background: "linear-gradient(to right, #01A7FA, #0BF1D3)",
                background:
                  "linear-gradient(to right, rgb(113 102 253), rgb(41 192 230))",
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
                          const validName = e.target.value.replace(
                            /[^a-zA-Z\s]/g,
                            ""
                          ); // Allow only letters and spaces
                          handleChange({
                            target: { name: "name", value: validName },
                          }); // Update state
                        }}
                        required
                        type="text"
                        inputProps={{ pattern: "^[A-Za-z ]+$" }} // Ensure only letters and spaces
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
                          const inputValue = e.target.value
                            .toLowerCase()
                            .trim(); // Convert to lowercase & trim spaces
                          handleChange({
                            target: { name: "email", value: inputValue },
                          });
                        }}
                        required
                        type="email"
                        error={!!errors.email}
                        helperText={errors.email}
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
                        required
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
                          const inputValue = e.target.value.replace(/\D/g, ""); // Remove non-numeric characters
                          if (inputValue.length > 10) return; // Restrict to 10 digits
                          handleChange({
                            target: { name: "phone", value: inputValue },
                          });
                        }}
                        required
                        type="tel"
                        inputProps={{
                          pattern: "^[6-9][0-9]{9}$",
                          maxLength: 10,
                        }}
                        error={!!errors.phone}
                        helperText={errors.phone}
                      />
                    </Grid>

                    <Grid item xs={12} sm={6} lg={6} xl={6}>
                      <Autocomplete
                        freeSolo // ✅ allows manual typing
                        options={visitReasons}
                        value={formData.reason}
                        onChange={(event, newValue) => {
                          setFormData((prev) => ({
                            ...prev,
                            reason: newValue || "",
                          }));
                        }}
                        onInputChange={(event, newInputValue) => {
                          setFormData((prev) => ({
                            ...prev,
                            reason: newInputValue,
                          }));
                        }}
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            label="Purpose of Visit"
                            required
                            fullWidth
                          />
                        )}
                      />
                    </Grid>
                    {/* Section 2 */}
                    {/* <Grid item xs={12} sm={6} lg={6} xl={6}>
                      <FormControl fullWidth required>
                        <InputLabel>Person to Meet</InputLabel>
                        <Select
                          name="personToMeet"
                          label="Person To Meet"
                          value={formData.personToMeet}
                          onChange={handleChange}
                          MenuProps={{
                            PaperProps: {
                              style: {
                                maxHeight: 200,
                                overflowY: "auto",
                              },
                            },
                          }}
                        >
                          {filteredUsers.map((user) => (
                            <MenuItem key={user._id} value={user._id}>
                              {user.name}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid> */}

                    <Grid item xs={12} sm={6} lg={6} xl={6}>
                      <FormControl fullWidth required>
                        <Autocomplete
                          options={filteredUsers}
                          getOptionLabel={(option) => option.name}
                          value={
                            filteredUsers.find(
                              (user) => user._id === formData.personToMeet
                            ) || null
                          }
                          // onChange={(event, newValue) => {
                          //   setFormData({
                          //     ...formData,
                          //     personToMeet: newValue ? newValue._id : "",
                          //   });
                          // }}
                          onChange={(event, newValue) => {
                            handleChange({
                              target: {
                                name: "personToMeet",
                                value: newValue ? newValue._id : "",
                              },
                            });
                          }}
                          renderInput={(params) => (
                            <TextField
                              {...params}
                              label="Person to Meet"
                              required
                            />
                          )}
                          isOptionEqualToValue={(option, value) =>
                            option._id === value._id
                          }
                        />
                      </FormControl>
                    </Grid>
                    {/* <Grid item xs={12} sm={6} lg={6} xl={6}>
                      <FormControl fullWidth required>
                        <InputLabel>Department</InputLabel>
                        <Select
                          name="department"
                          label="Department"
                          value={formData.department || ""}
                          onChange={handleChange}
                          MenuProps={{
                            PaperProps: {
                              style: {
                                maxHeight: 200,
                                overflowY: "auto",
                              },
                            },
                          }}
                        >
                          {departments.map((dept) => (
                            <MenuItem key={dept._id} value={dept._id}>
                              {dept.name.toUpperCase()}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid> */}

                    <Grid item xs={12} sm={6} lg={6} xl={6}>
                      <FormControl fullWidth required>
                        <Autocomplete
                          options={departments}
                          MenuProps={{
                            PaperProps: {
                              style: {
                                maxHeight: 200,
                                overflowY: "auto",
                              },
                            },
                          }}
                          getOptionLabel={(option) => option.name.toUpperCase()}
                          value={
                            departments.find(
                              (dept) => dept._id === formData.department
                            ) || null
                          }
                          // onChange={(event, newValue) => {
                          //   setFormData({
                          //     ...formData,
                          //     department: newValue ? newValue._id : "",
                          //   });
                          // }}
                          onChange={(event, newValue) => {
                            handleChange({
                              target: {
                                name: "department",
                                value: newValue ? newValue._id : "",
                              },
                            });
                          }}
                          renderInput={(params) => (
                            <TextField
                              {...params}
                              label="Department"
                              required
                            />
                          )}
                          isOptionEqualToValue={(option, value) =>
                            option._id === value._id
                          }
                        />
                      </FormControl>
                    </Grid>

                    <Grid item xs={12} sm={6} lg={6} xl={6}>
                      <FormControl fullWidth required>
                        <InputLabel>Document Type</InputLabel>
                        <Select
                          name="documentType"
                          label="Document Type"
                          value={formData.documentType || ""}
                          onChange={handleChange}
                          MenuProps={{
                            PaperProps: {
                              style: {
                                maxHeight: 200,
                                overflowY: "auto",
                              },
                            },
                          }}
                        >
                          <MenuItem selected disabled>
                            Select Document Type
                          </MenuItem>
                          <MenuItem value="aadhar">Aadhar</MenuItem>
                          <MenuItem value="pan">Pan Card</MenuItem>
                          <MenuItem value="dl">Driving License</MenuItem>
                          <MenuItem value="visa">Visa</MenuItem>
                          <MenuItem value="passport">Passport</MenuItem>
                        </Select>
                        {errors.documentType && (
                          <FormHelperText>{errors.documentType}</FormHelperText>
                        )}
                      </FormControl>
                    </Grid>
                    {/* <Grid item xs={12} sm={6} lg={6} xl={6}>
                      <TextField
                        fullWidth
                        variant="outlined"
                        name="documentNumber"
                        label="Document Number"
                        value={formData.documentNumber || ""}
                        onChange={handleChange}
                        error={!!errors.documentNumber}
                        helperText={errors.documentNumber}
                        required
                      />
                    </Grid> */}

                    <Grid item xs={12} sm={6} lg={6} xl={6}>
                      <TextField
                        fullWidth
                        label="Upload Govt ID"
                        variant="outlined"
                        type="file"
                        onChange={(event) => {
                          const file = event.target.files[0];
                          if (file) {
                            const allowedTypes = [
                              "image/png",
                              "image/jpeg",
                              "image/jpg",
                              "application/pdf",
                            ];

                            // const maxSize = 500 * 1024; // 500 KB

                            if (!allowedTypes.includes(file.type)) {
                              alert(
                                "Invalid file type! Please upload a PNG, JPEG, JPG, or PDF file."
                              );
                              event.target.value = ""; // Reset input
                              return;
                            }

                            // if (file.size > maxSize) {
                            //   alert(
                            //     "File size exceeds 500KB! Please upload a smaller file."
                            //   );
                            //   event.target.value = ""; // Reset input
                            //   return;
                            // }

                            handleFileChange(event); // Call your existing file handler
                          }
                        }}
                        accept="image/png, image/jpeg, image/jpg, application/pdf"
                        InputLabelProps={{ shrink: true }}
                        required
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
                        onBlur={(e) => {
                          const selectedDate = e.target.value;

                          if (selectedDate) {
                            const year = parseInt(
                              selectedDate.split("-")[0],
                              10
                            );

                            if (year < 1900 || year > 2025) {
                              alert(
                                "Please enter a valid year between 1900 and 2100."
                              );
                              handleChange({
                                target: { name: "date", value: "" },
                              });
                              return;
                            }

                            if (selectedDate < today) {
                              alert("You cannot select a past date!");
                              handleChange({
                                target: { name: "date", value: "" },
                              });
                            }
                          }
                        }}
                        InputLabelProps={{ shrink: true }}
                        inputProps={{
                          min: today,
                          max: "2100-12-31", // Restrict year selection up to 2100
                        }}
                        required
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
                        onChange={(event) => {
                          const currentTime = moment().format("HH:mm"); // Get current time
                          const selectedTime = event.target.value;
                          if (!formData.date) {
                            alert("Please select a date first.");
                            return;
                          }

                          if (
                            formData.date === today &&
                            selectedTime < currentTime
                          ) {
                            alert("You cannot select a past time."); // Show alert message
                            return;
                          }

                          setFormData((prevData) => ({
                            ...prevData,
                            timeFrom: selectedTime,
                          }));
                        }}
                        InputLabelProps={{ shrink: true }}
                        inputProps={{ min: moment().format("HH:mm") }} // Restrict past time selection
                        required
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
                        onChange={(event) => {
                          const currentTime = moment().format("HH:mm"); // Get current time
                          const selectedTime = event.target.value;
                          if (!formData.date) {
                            alert("Please select a date first.");
                            return;
                          }
                          if (!formData.timeFrom) {
                            alert(
                              "Please select Time From before selecting Time To"
                            );
                            return;
                          }
                          if (
                            formData.timeFrom &&
                            selectedTime <= formData.timeFrom
                          ) {
                            alert("End time must be after start time.");
                            return;
                          }
                          if (
                            formData.date === today &&
                            selectedTime < currentTime
                          ) {
                            alert("You cannot select a past time."); // Show alert message
                            return;
                          }

                          setFormData((prevData) => ({
                            ...prevData,
                            timeTo: selectedTime,
                          }));
                        }}
                        InputLabelProps={{ shrink: true }}
                        inputProps={{ min: moment().format("HH:mm") }} // Restrict past time selection
                        required
                      />
                    </Grid>
                    {isLocationEnabled && (
                      <Grid item xs={12} sm={6} lg={6} xl={6}>
                        <FormControl fullWidth>
                          <InputLabel>Entry Gate</InputLabel>
                          <Select
                            name="location"
                            label="Location"
                            value={formData.location || ""}
                            onChange={handleChange}
                            MenuProps={{
                              PaperProps: {
                                style: {
                                  maxHeight: 200,
                                  overflowY: "auto",
                                },
                              },
                            }}
                          >
                            <MenuItem selected disabled>
                              Select Gate
                            </MenuItem>
                            {locations.length > 0 &&
                              locations.map((loc) => (
                                <MenuItem key={loc._id} value={loc.name}>
                                  {loc.name.toUpperCase()}
                                </MenuItem>
                              ))}
                          </Select>
                          {errors.location && (
                            <FormHelperText>{errors.location}</FormHelperText>
                          )}
                        </FormControl>
                      </Grid>
                    )}
                  </Grid>
                  <Grid item xs={12} sm={12} lg={12} xl={12}>
                    <Grid>
                      <Box display="flex" alignItems="center" gap={2}>
                        <Typography>
                          Are you carrying any personal belongings?
                        </Typography>

                        <RadioGroup
                          row
                          value={formData.carryingBelongings || ""}
                          onChange={(e) => {
                            const value = e.target.value;
                            setFormData((prev) => ({
                              ...prev,
                              carryingBelongings: value,
                              belongings:
                                value === "no" ? "" : prev.belongings || "",
                            }));
                          }}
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
                      {errors.carryingBelongings && (
                        <FormHelperText sx={{ color: "red", ml: 2 }}>
                          {errors.carryingBelongings}
                        </FormHelperText>
                      )}
                    </Grid>

                    {formData.carryingBelongings === "yes" && (
                      <TextField
                        fullWidth
                        label="Please specify your belongings"
                        variant="outlined"
                        value={formData.belongings || ""}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            belongings: e.target.value,
                          }))
                        }
                        required
                        sx={{ mt: 2 }}
                      />
                    )}
                  </Grid>
                </Grid>
              </Grid>

              {/* Gate Selection */}
              {/* <Grid
                item
                xs={12}
                sx={{
                  marginTop: "2vh",
                }}
              >
                <Box
                  sx={{
                    border: "1px solid #ccc",
                    borderRadius: "8px",
                    padding: "16px",
                    textAlign: "center",
                  }}
                >
                  <Typography variant="h6" gutterBottom>
                    Select Gate
                  </Typography>
                  <Box
                    sx={{ display: "flex", justifyContent: "center", gap: 1 }}
                  >
                    {["Gate 1", "Gate 2", "Gate 3", "Gate 4"].map((gate) => (
                      <Button
                        key={gate}
                        variant={
                          selectedGate === gate ? "contained" : "outlined"
                        }
                        color="primary"
                        onClick={() => handleGateSelection(gate)}
                      >
                        {gate}
                      </Button>
                    ))}
                  </Box>
                </Box>
              </Grid> */}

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
                            color: "#0284c7",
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
                  disabled={isSubmitting || !isFormValid()} // ✅ updated line
                  onClick={handleSubmit}
                >
                  {isSubmitting ? "Submitting..." : "Submit"}
                </Button>
              </Grid>
            </Grid>
          </CardContent>
          {/* </Card> */}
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
