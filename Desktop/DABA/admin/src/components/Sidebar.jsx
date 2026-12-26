import React, { useContext, useState } from 'react'
import { AdminContext } from '../context/AdminContext'
import { NavLink, useNavigate } from 'react-router-dom'
import { assets } from '../assets/assets'
import { DoctorContext } from '../context/DoctorContext'


const adminLinks = [
  { to: '/admin-dashboard', icon: assets.home_icon, label: 'Dashboard' },
  { to: '/all-appointments', icon: assets.appointment_icon, label: 'Appointments' },
  { to: '/add-doctor', icon: assets.add_icon, label: 'Add Doctor' },
  { to: '/doctor-list', icon: assets.people_icon, label: 'Doctor List' },
]

const doctorLinks = [
  { to: '/doctor-dashboard', icon: assets.home_icon, label: 'Dashboard' },
  { to: '/doctor-appointments', icon: assets.appointment_icon, label: 'Appointments' },
  { to: '/doctor-profile', icon: assets.people_icon, label: 'Profile' },
]

const Sidebar = () => {
  const { aToken, setAToken } = useContext(AdminContext)
  const { dToken, setDToken } = useContext(DoctorContext)
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()

  if (!aToken && !dToken) return null

  const links = aToken ? adminLinks : doctorLinks

  const logout = () => {
    setOpen(false)
    navigate('/')
    aToken && setAToken('')
    aToken && localStorage.removeItem('aToken')
    dToken && setDToken('')
    dToken && localStorage.removeItem('dToken')
  }

  return (
    <>
      {/* menu button */}
      <button
        onClick={() => setOpen(!open)}
        aria-label='Menu'
        className='md:hidden fixed top-3 right-4 z-[60] w-10 h-10 rounded-full bg-primary text-white text-xl'
      >
        {open ? '✕' : '☰'}
      </button>

      {/* dark background */}
      <div
        onClick={() => setOpen(false)}
        className={`md:hidden fixed inset-0 z-[52] bg-black/40 transition-opacity duration-300 ${
          open ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      />

      {/* sliding sidebar */}
      <div
        className={`fixed md:static top-0 right-0 z-[55] h-full md:h-auto md:min-h-screen w-64 md:w-auto overflow-y-auto bg-white border-l md:border-l-0 md:border-r shadow-lg md:shadow-none transition-all duration-300 ease-in-out md:translate-x-0 md:visible ${
          open ? 'translate-x-0 visible' : 'translate-x-full invisible'
        }`}
      >
        <ul className='text-[#515151] mt-20 md:mt-5'>
          {links.map((link) => (
            <li key={link.to}>
              <NavLink
                to={link.to}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 py-3.5 px-6 md:px-9 md:min-w-72 ${
                    isActive ? 'bg-[#F2F3FF] border-r-4 border-primary' : ''
                  }`
                }
              >
                <img className='w-5 h-5' src={link.icon} alt='' />
                <p>{link.label}</p>
              </NavLink>
            </li>
          ))}
        </ul>

        <div className='md:hidden px-6 mt-6'>
          <button onClick={logout} className='w-full bg-primary text-white text-sm py-2.5 rounded-full'>
            Logout
          </button>
        </div>
      </div>
    </>
  )
}

export default Sidebar