import React, { useCallback, useContext, useState } from 'react'
import { assets } from '../assets/assets'
import { NavLink, useNavigate } from 'react-router-dom'
import { AppContext } from '../context/AppContext'
import { useEffect } from 'react'

const Navbar = () => {

  const navigate = useNavigate()
  const { token, setToken, userData } = useContext(AppContext)

  const [showMenu, setShowMenu] = useState(false)

  const [showNavbar, setShowNavbar] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);

  const logout = () => {
    setToken(false)
    localStorage.removeItem('token')
  }

  useEffect(() => {
  const handleScroll = () => {
    if (window.scrollY > lastScrollY && window.scrollY > 80) {
      // Scrolling down
      setShowNavbar(false);
    } else {
      // Scrolling up
      setShowNavbar(true);
    }

    setLastScrollY(window.scrollY);
  };

  window.addEventListener('scroll', handleScroll);

  return () => window.removeEventListener('scroll', handleScroll);
}, [lastScrollY]);
  return (
<div
  className={`fixed top-0 left-0 w-full bg-white z-50 border-b  border-gray-200 shadow-sm transition-transform duration-300 ${
    showNavbar ? 'translate-y-0' : '-translate-y-full'
  }`}
>
  <div className="max-w-7xl mx-auto flex items-center justify-between h-20 px-4 sm:px-6 lg:px-8">

    {/* Logo */}
    <img
      onClick={() => navigate('/')}
      className="w-40 md:w-48 h-auto object-contain cursor-pointer flex-shrink-0"
      src={assets.logo}
      alt="Clinicare Logo"
    />

    {/* Desktop Navigation */}
    <ul className="hidden md:flex items-center justify-center gap-6 lg:gap-10 text-sm font-medium text-gray-700">

      {[
        { name: 'Home', path: '/' },
        { name: 'All Doctors', path: '/doctors' },
        { name: 'About', path: '/about' },
        { name: 'Contact', path: '/contact' }
      ].map((item) => (
        <li key={item.path}>
          <NavLink
            to={item.path}
            className={({ isActive }) =>
              `relative py-2 transition-colors duration-200 ${
                isActive
                  ? 'text-primary'
                  : 'hover:text-primary'
              }`
            }
          >
            {item.name}
          </NavLink>
        </li>
      ))}
    </ul>

    {/* Right Section */}
    <div className="flex items-center  justify-end gap-4">

      {token && userData ? (

        <div className="relative group flex items-center gap-2 cursor-pointer">

          <img
            className="w-9 h-9 rounded-full object-cover"
            src={userData.image}
            alt="Profile"
          />

          <img
            className="w-3"
            src={assets.dropdown_icon}
            alt=""
          />

          {/* Profile Dropdown */}
          <div className="absolute top-full right-0 pt-4 hidden group-hover:block z-30">

            <div className="min-w-48 bg-white shadow-lg border rounded-lg flex flex-col gap-3 p-4 text-sm text-gray-600">

              <p
                onClick={() => navigate('/my-profile')}
                className="hover:text-primary cursor-pointer"
              >
                My Profile
              </p>

              <p
                onClick={() => navigate('/my-appointments')}
                className="hover:text-primary cursor-pointer"
              >
                My Appointments
              </p>

              <p
                onClick={logout}
                className="hover:text-primary cursor-pointer"
              >
                Logout
              </p>

            </div>
          </div>
        </div>

      ) : (

        <button
          onClick={() => navigate('/login')}
          className="hidden md:block bg-primary text-white px-6 py-2.5 rounded-full font-medium whitespace-nowrap hover:opacity-90 transition"
        >
          Create Account
        </button>

      )}

      {/* Mobile Menu Button */}
      <img
        onClick={() => setShowMenu(true)}
        className="w-6 cursor-pointer md:hidden"
        src={assets.menu_icon}
        alt="Menu"
      />

    </div>
  </div>

  {/* Mobile Navigation */}
  <div
    className={`fixed top-0 right-0 h-screen bg-white z-50 md:hidden overflow-hidden transition-all duration-300 ${
      showMenu ? 'w-full' : 'w-0'
    }`}
  >

    <div className="flex items-center justify-between px-5 py-6 border-b">

      <img
        className="w-36 object-contain"
        src={assets.logo}
        alt="Clinicare Logo"
      />

      <img
        onClick={() => setShowMenu(false)}
        className="w-7 cursor-pointer"
        src={assets.cross_icon}
        alt="Close"
      />

    </div>

    <ul className="flex flex-col items-center gap-5 mt-10 text-lg font-medium text-gray-700">

   {[
  { name: "Login", path: "/login" },
  { name: "Home", path: "/" },
  { name: "All Doctors", path: "/doctors" },
  { name: "About", path: "/about" },
  { name: "Contact", path: "/contact" },
].map((item) => (
  <NavLink
    key={item.path}
    onClick={() => setShowMenu(false)}
    to={item.path}
    className={({ isActive }) => {
      if (!token && item.path === "/login") {
        return "px-6 py-2 rounded-lg bg-primary text-white";
      }

      return `px-6 py-2 rounded-lg transition ${
        isActive
          ? "bg-primary text-white"
          : "hover:bg-gray-100"
      }`;
    }}
  >
    {item.name}
  </NavLink>
))}
      

    </ul>
  </div>
</div>
  )
}

export default Navbar
