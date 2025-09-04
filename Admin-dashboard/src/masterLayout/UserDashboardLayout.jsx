// USER DASHBOARD LAYOUT

import { Icon } from "@iconify/react/dist/iconify.js";
import QrCodeScannerIcon from "@mui/icons-material/QrCodeScanner";
import React, { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
// import BZ_Logo from "../assets/logo/BZ_Logo_Security.png";
// import Small_BZ_Logo from "../assets/logo/FavIcon.png";
import tempLogo from "../assets/logo/logo-light.png";
import tempFavIcon from "../assets/logo/logo-icon.png";
import "../global.css";
import axios from "axios";

const UserDashboardLayout = ({ children }) => {
  let [sidebarActive, seSidebarActive] = useState(false);
  let [mobileMenu, setMobileMenu] = useState(false);
  const [Logo, setLogo] = useState(null);
  const [favIcon, setFavIcon] = useState(null);
  const [details, setDetails] = useState({});
  const location = useLocation();
  const navigate = useNavigate();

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

  useEffect(() => {
    const fetchCompanyDetails = async () => {
      try {
        const companyId = localStorage.getItem("companyId");
        const response = await axios.get(
          `${process.env.REACT_APP_BACKEND_URL}/admin/${companyId}`
        );
        if (response.status === 200) {
          setLogo(response.data.clogo);
          setFavIcon(response.data.cfavIcon);
          setDetails(response.data);
        }
      } catch (error) {
        console.error("Error fetching company details", error.message);
      }
    };
    fetchCompanyDetails();
  }, []);

  const handleScanClick = () => {
    navigate("/scan-page-security");
  };
  const handleLogout = () => {
    localStorage.removeItem("userToken");
    localStorage.removeItem("companyId");
    navigate("/sing-in");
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
          <Link to="/userDashboard" className="sidebar-logo">
            <img
              src={Logo ? Logo : tempLogo}
              alt="site logo"
              className="light-logo"
            />
            <img
              src="assets/images/logo-light.png"
              alt="site logo"
              className="dark-logo"
            />
            <img
              src={favIcon ? favIcon : tempFavIcon}
              alt="site logo"
              className="logo-icon"
            />
          </Link>
        </div>

        <div className="sidebar-menu-area">
          <ul className="sidebar-menu" id="sidebar-menu">
            <li className="">
              <NavLink
                to="/userDashboard"
                className={(navData) => (navData.isActive ? "active-page" : "")}
              >
                <Icon icon="tdesign:scan" className="menu-icon" />
                <span>Scanning</span>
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
                      {/* <li>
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
                                  </li> */}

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
          }}
        >
          <div className="icon-section">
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

export default UserDashboardLayout;
