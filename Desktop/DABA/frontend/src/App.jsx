import React from 'react'
import { Route, Routes } from 'react-router-dom'
import Home from './pages/Home'
import Doctors from './pages/Doctors'
import Login from './pages/Login'
import About from './pages/About'
import MyProfile from './pages/MyProfile'
import MyAppointments from './pages/MyAppointments'
import Appointment from './pages/Appointment'
import Navbar from './components/Navbar'
import Contact from './pages/Contact'
import Footer from '../src/components/Footer'
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css'
import { assets } from './assets/assets'
import { IoCall } from "react-icons/io5";
import ResetPassword from './pages/ResetPassword'

const App = () => {
  return (
    <div className="mx-4 mt-24 sm:mx-[10%]">
      <ToastContainer />



      <Navbar />
<a
  href="tel:0000"
  className="fixed top-24 right-6 z-40 bg-red-600 hover:bg-red-700 text-white w-10 h-10 sm:w-14 sm:h-14 rounded-full flex items-center justify-center shadow-lg animate-pulse"
>
  <IoCall className="text-2xl" />
</a>

      <Routes>
        <Route path='/' element={<Home />} />
        <Route path='/doctors' element={<Doctors />} />
        <Route path='/doctors/:speciality' element={<Doctors />} />
        <Route path='/login' element={<Login />} />
        <Route path='/reset-password/:token' element={<ResetPassword />} />
        <Route path='/about' element={<About />} />
        <Route path='/contact' element={<Contact />} />
        <Route path='/my-profile' element={<MyProfile />} />
        <Route path='/my-appointments' element={<MyAppointments />} />
        <Route path='/appointment/:docId' element={<Appointment />} />
      </Routes>
      <Footer />
    </div>
  )
}

export default App
