import { useEffect } from "react";

const useAutoLogout = (navigate) => {
  useEffect(() => {
    const checkTokenExpiry = () => {
      const token =
        localStorage.getItem("adminToken") ||
        localStorage.getItem("userToken") ||
        localStorage.getItem("deptUserToken");

      if (!token) return;

      const decodedToken = JSON.parse(atob(token.split(".")[1]));
      const expTime = decodedToken.exp * 1000;
      const currentTime = Date.now();

      const remainingTime = expTime - currentTime;

      // console.log(
      //   `⏰ Auto logout in: ${Math.floor(remainingTime / 1000)} seconds`
      // );

      if (remainingTime <= 0) {
        handleLogout();
      } else {
        const timeout = setTimeout(() => {
          handleLogout();
        }, remainingTime);

        return () => clearTimeout(timeout);
      }
    };

    const handleLogout = () => {
      // console.log("🔒 Logging out due to token expiry");

      localStorage.removeItem("adminToken");
      localStorage.removeItem("userToken");
      localStorage.removeItem("deptUserToken");

      navigate("/sign-in");
    };

    checkTokenExpiry();

    // Also check on tab visibility change (e.g., user switched tabs)
    document.addEventListener("visibilitychange", checkTokenExpiry);

    return () => {
      document.removeEventListener("visibilitychange", checkTokenExpiry);
    };
  }, [navigate]);
};

export default useAutoLogout;
