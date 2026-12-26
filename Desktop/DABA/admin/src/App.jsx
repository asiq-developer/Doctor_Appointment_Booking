import React, { useContext } from 'react';
import Login from './pages/Login';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { AdminContext } from './context/AdminContext';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import { Navigate, Route, Routes } from 'react-router-dom';
import Dashboard from './pages/Admin/Dashboard';
import AllApointments from './pages/Admin/AllApointments';
import DoctorList from './pages/Admin/DoctorList';
import AddDoctor from './pages/Admin/AddDoctor';
import { DoctorContext } from './context/DoctorContext';
import DoctorDashboard from './pages/Doctor/DoctorDashboard';
import DoctorProfile from './pages/Doctor/DoctorProfile';
import DoctorAppointments from './pages/Doctor/DoctorAppointments';
import AdminResetPassword from './pages/Admin/AdminResetPasssword';
import DoctorResetPassword from './pages/Doctor/DoctorResetPassword';

const App = () => {
  const { aToken } = useContext(AdminContext);
  const { dToken } = useContext(DoctorContext)

  return aToken || dToken ? (
    <div className="bg-[#F8F9FD]">
      <ToastContainer />
      <Navbar />
      <div className='flex items-start'>

        <Sidebar />
        <Routes>

          <Route
            path="/"
            element={
              aToken
                ? <Navigate to="/admin-dashboard" />
                : <Navigate to="/doctor-dashboard" />
            }
          />  
 
          <Route path='/admin-dashboard' element={<Dashboard />} />
          <Route path='/all-appointments' element={<AllApointments />} />
          <Route path='/add-doctor' element={<AddDoctor />} />
          <Route path='/doctor-list' element={<DoctorList />} />


          <Route path='/doctor-dashboard' element={<DoctorDashboard />} />
          <Route path='/doctor-appointments' element={<DoctorAppointments />} />
          <Route path='/doctor-profile' element={<DoctorProfile />} />
        </Routes>

      </div>
    </div>
) : (
  <>
    <ToastContainer />
<Routes>
  <Route path="/" element={<Login />} />

  <Route
    path="/admin-reset-password/:token"
    element={<AdminResetPassword />}
  />

  <Route
    path="/doctor-reset-password/:token"
    element={<DoctorResetPassword />}
  />

  <Route path="*" element={<Navigate to="/" />} />
</Routes>
    
  </>
);
};

export default App;