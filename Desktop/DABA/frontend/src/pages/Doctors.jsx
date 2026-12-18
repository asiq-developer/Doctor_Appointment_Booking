import React, { useContext, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { AppContext } from '../context/AppContext'


const Doctors = () => {
  const [filterDoc , setFilterDoc] = useState([])
  const [showFilter , setShowFilter] = useState(false)
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate()
  
  const { speciality } = useParams()
const {doctors} = useContext(AppContext) 

const applyFilter = () => {
  if(speciality){
    setFilterDoc(doctors.filter(doc => doc.speciality === speciality))

  }else{
    setFilterDoc(doctors)
  }
}
useEffect(() => {
  setLoading(true);

  const timer = setTimeout(() => {
    applyFilter();
    setLoading(false);
  }, 500); // Adjust time or remove if fetching from API

  return () => clearTimeout(timer);
}, [doctors, speciality]);
  return (
    <div>
      <p className='text-gray-600'>Browse through the doctors specialist</p>
      <div className='flex flex-col sm:flex-row items-start gap-5 mt-5  '>
        <button className={`py-1 px-3 border rounded text-sm transition-all sm:hidden ${showFilter ? 'bg-primary text-white' : ''}`} onClick={()=>setShowFilter(prev => !prev)}>Filters</button>
        <div className={`flex-col gap-4 text-sm text-gray-600 ${showFilter ? 'flex' : 'hidden sm:flex'}`}>
          <p onClick={()=> speciality === 'General Physician' ? navigate('/doctors') : navigate('/doctors/General Physician')} className={`w-[94vw] sm:w-auto pl-3 py-1.5 pr-16 border border-gray-300 rounded transition-all cursor-pointer ${speciality === "General Physician" ? "bg-indigo-100 text-black" : ""} `}>General Physician</p>
          <p onClick={()=> speciality === 'Gynecologist' ? navigate('/doctors') : navigate('/doctors/Gynecologist')} className={`w-[94vw] sm:w-auto pl-3 py-1.5 pr-16 border border-gray-300 rounded transition-all cursor-pointer ${speciality === "Gynecologist" ? "bg-indigo-100 text-black" : ""} `}>Gynecologist</p>
          <p onClick={()=> speciality === 'Dermatologist' ? navigate('/doctors') : navigate('/doctors/Dermatologist')} className={`w-[94vw] sm:w-auto pl-3 py-1.5 pr-16 border border-gray-300 rounded transition-all cursor-pointer ${speciality === "Dermatologist" ? "bg-indigo-100 text-black" : ""} `}>Dermatologist</p>
          <p onClick={()=> speciality === 'Pediatricians' ? navigate('/doctors') : navigate('/doctors/Pediatricians')} className={`w-[94vw] sm:w-auto pl-3 py-1.5 pr-16 border border-gray-300 rounded transition-all cursor-pointer ${speciality === "Pediatricians" ? "bg-indigo-100 text-black" : ""} `}>Pediatricians</p>
          <p onClick={()=> speciality === 'Neurologist' ? navigate('/doctors') : navigate('/doctors/Neurologist')} className={`w-[94vw] sm:w-auto pl-3 py-1.5 pr-16 border border-gray-300 rounded transition-all cursor-pointer ${speciality === "Neurologist" ? "bg-indigo-100 text-black" : ""} `}>Neurologist</p>
          <p onClick={()=> speciality === 'gastroenterologist' ? navigate('/doctors') : navigate('/doctors/gastroenterologist')} className={`w-[94vw] sm:w-auto pl-3 py-1.5 pr-16 border border-gray-300 rounded transition-all cursor-pointer ${speciality === 'Gastroenterologist'? "bg-indigo-100 text-black" : ""}  `}>Gastroenterologist</p>
        </div>
<div className="w-full">
  {loading ? (
    <div className="flex justify-center items-center h-80">
      <div className="w-12 h-12 border-4 border-blue-200 border-t-primary rounded-full animate-spin"></div>
    </div>
  ) : filterDoc.length > 0 ? (
    <div className="grid grid-cols-auto gap-4 gap-y-6">
      {filterDoc.map((item, index) => (
        <div
          key={index}
          onClick={() => navigate(`/appointment/${item._id}`)}
          className="border border-blue-200 rounded-xl overflow-hidden cursor-pointer hover:-translate-y-2 transition-all duration-500"
        >
          <img className="bg-blue-50" src={item.image} alt="" />

          <div className="p-4">
            <div
              className={`flex items-center gap-2 text-sm ${
                item.available ? "text-green-500" : "text-gray-500"
              }`}
            >
              <p
                className={`w-2 h-2 rounded-full ${
                  item.available ? "bg-green-500" : "bg-gray-500"
                }`}
              ></p>
              <p>{item.available ? "Available" : "Not Available"}</p>
            </div>

            <p className="text-gray-900 text-lg font-medium">{item.name}</p>
            <p className="text-gray-600 text-sm">{item.speciality}</p>
          </div>
        </div>
      ))}
    </div>
  ) : (
    <div className="flex justify-center items-center h-60">
      <p className="text-gray-500 text-lg font-medium">
        No doctors available.
      </p>
    </div>
  )}
</div>
</div>
      
      
    </div>
  )
}

export default Doctors
