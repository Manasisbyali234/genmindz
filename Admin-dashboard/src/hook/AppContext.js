// context/AppContext.js
import React, { createContext, useContext, useEffect, useState } from "react";
import axios from "axios";

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [planCategory, setPlanCategory] = useState("");
  const [isLocationEnabled, setIsLocationEnabled] = useState(false);
  const [adminId, setAdminId] = useState("");

  // ✅ Fetch admin data once adminId is available
  useEffect(() => {
    const id = localStorage.getItem("adminId"); // Or however you store it
    if (!id) return;

    setAdminId(id);

    const fetchAdminData = async () => {
      try {
        const { data } = await axios.get(
          `${process.env.REACT_APP_BACKEND_URL}/admin/details/${id}`
        );
        setPlanCategory(data.admin.planCategory);
        setIsLocationEnabled(data.admin.locationEnabled);
      } catch (error) {
        console.error("Failed to fetch admin data:", error.message);
      }
    };

    fetchAdminData();
  }, []);

  return (
    <AppContext.Provider
      value={{
        planCategory,
        isLocationEnabled,
        setPlanCategory,
        setIsLocationEnabled,
        adminId,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => useContext(AppContext);
