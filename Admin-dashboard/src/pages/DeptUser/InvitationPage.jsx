import React from "react";
import DeptUserDashboardLayout from "../../masterLayout/DeptUserDashboardLayout";
import InvitationLayer from "../../components/DeptUserLayer/InvitationLayer";

const InvitationPage = () => {
  return (
    <>
      <DeptUserDashboardLayout>
        <InvitationLayer />
      </DeptUserDashboardLayout>
    </>
  );
};

export default InvitationPage;
