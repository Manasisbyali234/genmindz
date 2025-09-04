import { Icon } from "@iconify/react/dist/iconify.js";
import React, { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import "../global.css";
import PeopleAltIcon from "@mui/icons-material/PeopleAlt";
import QrCodeScannerIcon from "@mui/icons-material/QrCodeScanner";
import PersonIcon from "@mui/icons-material/Person";
// import BZ_Logo from "../assets/logo/BZ_Logo_Security.png";
// import Small_BZ_Logo from "../assets/logo/FavIcon.png";
import Logo from "../assets/logo/logo-light.png";
import favIcon from "../assets/logo/logo-icon.png";
import axios from "axios";

const MasterLayout = ({ children }) => {
  let [sidebarActive, seSidebarActive] = useState(false);
  let [mobileMenu, setMobileMenu] = useState(false);
  const [details, setdetails] = useState({});
  const [isProUser, setIsProUser] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const getCompanyDetails = async () => {
      try {
        const companyId = localStorage.getItem("companyId");
        const response = await axios.get(
          `${process.env.REACT_APP_BACKEND_URL}/admin/${companyId}`
        );

        setdetails(response.data);
        if (response.data.planCategory === "pro") {
          setIsProUser(true);
        }
      } catch (error) {
        console.error("Error fetching company details", error);
      }
    };
    getCompanyDetails();
  }, []);

  useEffect(() => {
    // Function to handle dropdown clicks
    const handleDropdownClick = (event) => {
      event.preventDefault();
      const clickedLink = event.currentTarget;
      const clickedDropdown = clickedLink.closest(".dropdown");

      if (!clickedDropdown) return;

      const isActive = clickedDropdown.classList.contains("open");

      // Close all dropdowns
      const allDropdowns = document.querySelectorAll(".sidebar-menu .dropdown");
      allDropdowns.forEach((dropdown) => {
        dropdown.classList.remove("open");
      });

      // Toggle the clicked dropdown
      if (!isActive) {
        clickedDropdown.classList.add("open");
      }
    };

    // Attach click event listeners to all dropdown triggers
    const dropdownTriggers = document.querySelectorAll(
      ".sidebar-menu .dropdown > a, .sidebar-menu .dropdown > Link"
    );

    dropdownTriggers.forEach((trigger) => {
      trigger.addEventListener("click", handleDropdownClick);
    });

    // Function to open submenu based on current route
    const openActiveDropdown = () => {
      const allDropdowns = document.querySelectorAll(".sidebar-menu .dropdown");
      allDropdowns.forEach((dropdown) => {
        const submenuLinks = dropdown.querySelectorAll(".sidebar-submenu li a");
        submenuLinks.forEach((link) => {
          if (
            link.getAttribute("href") === location.pathname ||
            link.getAttribute("to") === location.pathname
          ) {
            dropdown.classList.add("open");
          }
        });
      });
    };

    // Open the submenu that contains the open route
    openActiveDropdown();

    // Cleanup event listeners on unmount
    return () => {
      dropdownTriggers.forEach((trigger) => {
        trigger.removeEventListener("click", handleDropdownClick);
      });
    };
  }, [location.pathname]);

  let sidebarControl = () => {
    seSidebarActive(!sidebarActive);
  };

  let mobileMenuControl = () => {
    setMobileMenu(!mobileMenu);
  };

  const handleScanClick = () => {
    navigate("/scan-page");
  };

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("companyId");
    localStorage.removeItem("adminId");
    navigate("/sign-in");
  };

  return (
    <section className={mobileMenu ? "overlay active" : "overlay "}>
      {/* sidebar */}
      <aside
        className={
          sidebarActive
            ? "sidebar active "
            : mobileMenu
            ? "sidebar sidebar-open"
            : "sidebar"
        }
      >
        <button
          onClick={mobileMenuControl}
          type="button"
          className="sidebar-close-btn"
        >
          <Icon icon="radix-icons:cross-2" />
        </button>

        <div>
          <Link
            to="/"
            className="sidebar-logo"
            style={{ justifyContent: "center" }}
          >
            {/* <img src={BZ_Logo} alt="site logo" className="light-logo" /> */}
            {/* <img src={details.clogo} alt="site logo" className="light-logo" /> */}
            {details.clogo ? (
              <img
                src={details.clogo}
                alt="site logo"
                className="light-logo"
                style={{
                  width: "168px",
                  height: "40px",
                }}
              />
            ) : (
              <img src={Logo} alt="site logo" className="light-logo" />
            )}

            {/* <img src={Small_BZ_Logo} alt="site logo" className="logo-icon" /> */}
            {/* <img src={details.cfavIcon} alt="site logo" className="logo-icon" /> */}
            {details.cfavIcon ? (
              <img
                src={details.cfavIcon}
                alt="site logo"
                className="w-40-px h-40-px object-fit-cover logo-icon"
              />
            ) : (
              <img src={favIcon} alt="site logo" className="logo-icon" />
            )}
          </Link>
        </div>
        <div className="sidebar-menu-area">
          <ul className="sidebar-menu" id="sidebar-menu">
            <li className="">
              <NavLink
                to="/"
                className={(navData) => (navData.isActive ? "active-page" : "")}
              >
                <Icon
                  icon="solar:home-smile-angle-outline"
                  className="menu-icon"
                />
                <span>Dashboard</span>
              </NavLink>
            </li>
            {/* My Profile page */}
            <li className="">
              <NavLink
                to="/view-profile"
                className={(navData) => (navData.isActive ? "active-page" : "")}
              >
                <Icon icon="solar:user-linear" className="menu-icon" />
                <span>Organizer Profile</span>
              </NavLink>
            </li>
            {/* Visitor List  */}
            <li className="dropdown">
              <Link to="#">
                <Icon
                  icon="flowbite:users-group-outline"
                  className="menu-icon"
                />
                <span>Visitor List</span>
              </Link>
              <ul className="sidebar-submenu">
                <li>
                  <NavLink
                    to="/scanned-user"
                    className={(navData) =>
                      navData.isActive ? "active-page" : ""
                    }
                  >
                    <i className="ri-circle-fill circle-icon text-warning-600 w-auto" />{" "}
                    Scanned User
                  </NavLink>
                </li>
                <li>
                  <NavLink
                    to="/reg-user"
                    className={(navData) =>
                      navData.isActive ? "active-page" : ""
                    }
                  >
                    <i className="ri-circle-fill circle-icon text-primary-600 w-auto" />{" "}
                    Registered User
                  </NavLink>
                </li>
              </ul>
            </li>

            {/* User management */}
            <li className="dropdown">
              <Link to="#">
                <Icon icon="tdesign:user" className="menu-icon" />
                <span>User Management</span>
              </Link>
              <ul className="sidebar-submenu">
                <li>
                  <NavLink
                    to="/dept-user"
                    className={(navData) =>
                      navData.isActive ? "active-page" : ""
                    }
                  >
                    <i className="ri-circle-fill circle-icon text-danger-600 w-auto" />{" "}
                    Employee
                  </NavLink>
                </li>
                <li>
                  <NavLink
                    to="/security-user"
                    className={(navData) =>
                      navData.isActive ? "active-page" : ""
                    }
                  >
                    <i className="ri-circle-fill circle-icon text-success-600 w-auto" />{" "}
                    Security
                  </NavLink>
                </li>
              </ul>
            </li>

            {/* Scan Page */}
            <li className="">
              <NavLink
                to="/scan-admin"
                className={(navData) => (navData.isActive ? "active-page" : "")}
              >
                <Icon icon="tdesign:scan" className="menu-icon" />
                <span>Scanning</span>
              </NavLink>
            </li>

            {/* Subscription */}
            <li className="">
              <NavLink
                to="/subscription"
                className={(navData) => (navData.isActive ? "active-page" : "")}
              >
                <Icon icon="ic:sharp-history" className="menu-icon" />
                <span>Subscription History</span>
              </NavLink>
            </li>
            {/* System management */}
            <li className="dropdown">
              <Link to="#">
                <Icon icon="grommet-icons:system" className="menu-icon" />
                <span>Master Setting</span>
              </Link>
              <ul className="sidebar-submenu">
                <li>
                  <NavLink
                    to="/departments"
                    className={(navData) =>
                      navData.isActive ? "active-page" : ""
                    }
                  >
                    <i className="ri-circle-fill circle-icon text-warning-600 w-auto" />{" "}
                    Departments
                  </NavLink>
                </li>
                {isProUser && (
                  <li>
                    <NavLink
                      to="/locations"
                      className={(navData) =>
                        navData.isActive ? "active-page" : ""
                      }
                    >
                      <i className="ri-circle-fill circle-icon text-primary-600 w-auto" />{" "}
                      Gates
                    </NavLink>
                  </li>
                )}
              </ul>
            </li>
            {/* Help and support */}
            <li className="">
              <NavLink
                to="/help-support"
                className={(navData) => (navData.isActive ? "active-page" : "")}
              >
                <Icon icon="mdi:support" className="menu-icon" />
                <span>Help & Support</span>
              </NavLink>
            </li>
            {/* Logout */}
            <li className="">
              <Link to="/sign-in" className="gap-2" onClick={handleLogout}>
                <Icon icon="lucide:power" className="icon text-xl" />
                <span>Log Out</span>
              </Link>
            </li>
          </ul>
        </div>
      </aside>

      <main
        className={sidebarActive ? "dashboard-main active" : "dashboard-main"}
      >
        <div className="navbar-header">
          <div className="row align-items-center justify-content-between">
            <div className="col-auto">
              <div className="d-flex flex-wrap align-items-center gap-4">
                <button
                  type="button"
                  className="sidebar-toggle"
                  onClick={sidebarControl}
                >
                  {sidebarActive ? (
                    <Icon
                      icon="iconoir:arrow-right"
                      className="icon text-2xl non-active"
                    />
                  ) : (
                    <Icon
                      icon="heroicons:bars-3-solid"
                      className="icon text-2xl non-active "
                    />
                  )}
                </button>
                <button
                  onClick={mobileMenuControl}
                  type="button"
                  className="sidebar-mobile-toggle"
                >
                  <Icon icon="heroicons:bars-3-solid" className="icon" />
                </button>
                {/* <form className="navbar-search">
                  <input type="text" name="search" placeholder="Search" />
                  <Icon icon="ion:search-outline" className="icon" />
                </form> */}
              </div>
            </div>
            <div className="col-auto">
              <div className="d-flex flex-wrap align-items-center gap-3">
                {/* Notification dropdown end */}
                <div className="dropdown">
                  <button
                    className="d-flex justify-content-center align-items-center rounded-circle"
                    type="button"
                    data-bs-toggle="dropdown"
                  >
                    <img
                      src={
                        details?.cfavIcon
                          ? details.cfavIcon
                          : "assets/images/user.png"
                      }
                      alt="image_user"
                      className="w-40-px h-40-px object-fit-cover rounded-circle"
                    />
                  </button>
                  <div className="dropdown-menu to-top dropdown-menu-sm">
                    <div className="py-16 px-16 radius-8 bg-primary-50 mb-16 d-flex align-items-center justify-content-between gap-2">
                      <div>
                        <h6 className="text-lg text-primary-light fw-semibold mb-2">
                          {details.companyName}
                        </h6>
                      </div>
                      <button type="button" className="hover-text-danger">
                        <Icon
                          icon="radix-icons:cross-1"
                          className="icon text-xl"
                        />
                      </button>
                    </div>
                    <ul className="to-top-list">
                      <li>
                        <Link
                          className="dropdown-item text-black px-0 py-8 hover-bg-transparent hover-text-primary d-flex align-items-center gap-3"
                          to="/view-profile"
                        >
                          <Icon
                            icon="solar:user-linear"
                            className="icon text-xl"
                          />{" "}
                          Organizer Profile
                        </Link>
                      </li>

                      <li>
                        <Link
                          className="dropdown-item text-black px-0 py-8 hover-bg-transparent hover-text-danger d-flex align-items-center gap-3"
                          to="/sign-in"
                          onClick={handleLogout}
                        >
                          <Icon icon="lucide:power" className="icon text-xl" />{" "}
                          Log Out
                        </Link>
                      </li>
                    </ul>
                  </div>
                </div>
                {/* Profile dropdown end */}
              </div>
            </div>
          </div>
        </div>

        {/* dashboard-main-body */}
        <div className="dashboard-main-body">{children}</div>
        <div id="reader"></div>
        {/* Icon section for Mobile Screen */}
        <footer
          id="mobile-footer"
          // className={isFixed ? "fixed-footer" : ""}
          style={{
            backgroundColor: "white",
            height: "12vh",
            alignItems: "center",
          }}
        >
          <div className="icon-section">
            <div className="icons" onClick={() => navigate("/all-users-list")}>
              <div
                className="icon-wrapper"
                style={{
                  color: "#0d6efd",
                  backgroundColor: "#d4e0fc",
                }}
              >
                <PersonIcon fontSize="large" />
              </div>
              <span>Request</span>
            </div>
            <div className="icons" onClick={handleScanClick}>
              <div
                className="icon-wrapper"
                style={{
                  color: "#0d6efd",
                  backgroundColor: "#d4e0fc",
                }}
              >
                <QrCodeScannerIcon fontSize="large" />
              </div>
              <span>Scan</span>
            </div>
            <div className="icons" onClick={() => navigate("/reg-user")}>
              <div
                className="icon-wrapper"
                style={{
                  color: "#0d6efd",
                  backgroundColor: "#d4e0fc",
                }}
              >
                <PeopleAltIcon fontSize="large" />
              </div>
              <span>Users</span>
            </div>
          </div>
        </footer>

        {/* Footer section */}
        <footer className="d-footer">
          <div className="row align-items-center justify-content-between">
            <div
              className="col-auto"
              style={{
                width: "100%",
                display: "flex",
                justifyContent: "space-between",
              }}
            >
              <p className="mb-0 text-sm text-gray-600">
                © {new Date().getFullYear()} Genmindz. All Rights Reserved.
              </p>
              <div className="flex gap-4 mt-1 text-sm text-blue-600">
                <Link to="/terms" className="hover:underline">
                  Terms & Conditions
                </Link>
              </div>
              <div className="flex gap-4 mt-1 text-sm text-blue-600">
                <Link to="/privacy" className="hover:underline">
                  Privacy Policy
                </Link>
              </div>
            </div>

            {/* <div className="col-auto">
              <p className="mb-0">
                Made by{" "}
                <Link
                  to="https://www.metromindz.com"
                  className="text-primary-600"
                >
                  MetroMindz Software Pvt Ltd
                </Link>
              </p>
            </div> */}
          </div>
        </footer>
      </main>
    </section>
  );
};

export default MasterLayout;
