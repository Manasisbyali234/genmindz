import React from 'react'
import DeptUserDashboardLayout from '../../masterLayout/DeptUserDashboardLayout'
import NewScannedUserLayer from '../../components/DeptUserLayer/NewScannedUserLayer'

const DeptScannedUserPage = () => {
  return (
    <>
      <DeptUserDashboardLayout>
        <NewScannedUserLayer/>
      </DeptUserDashboardLayout>
    </>
  )
}

export default DeptScannedUserPage
