import React, { useContext, useEffect } from 'react'
import { DoctorContext } from '../../context/DoctorContext'
import { assets } from '../../assets/assets'
import { AppContext } from '../../context/AppContext'
import axios from "axios";
import { toast } from "react-toastify";

const DoctorDashboard = () => {

  const { dToken , dashData , setDashData , getDashData , completeAppointment , cancelAppointment , profileData ,   setProfileData,
  getProfileData, backendurl } = useContext(DoctorContext)
  const { currency , slotDateFormat } = useContext(AppContext)
  useEffect(()=>{
    if(dToken){
      getDashData()
      getProfileData()
    }

  },[dToken])

  const toggleAvailability = async () => {
  try {
    const updatedAvailability = !profileData.available;

    const updateData = {
      address: profileData.address,
      fees: profileData.fees,
      available: updatedAvailability,
    };

    const { data } = await axios.post(
      backendurl + "/api/doctor/update-profile",
      updateData,
      { headers: { dToken } }
    );

    if (data.success) {
      setProfileData((prev) => ({
        ...prev,
        available: updatedAvailability,
      }));
      toast.success("Availability updated");
    } else {
      toast.error(data.message);
    }
  } catch (error) {
    toast.error(error.message);
  }
};

  
  return dashData && (
    <div className='m-5'>
 <div className='grid grid-cols-2 gap-3 sm:flex sm:flex-wrap'>
  <div className='flex items-center gap-2 bg-white p-3 sm:p-4 min-w-0 sm:min-w-52 rounded border-2 border-gray-100 cursor-pointer hover:scale-105 transition-all'>
    <img className='w-9 sm:w-14 shrink-0' src={assets.earning_icon} alt='' />
    <div className='min-w-0'>
      <p className='text-base sm:text-xl font-semibold text-gray-600 break-words'>{currency}{dashData.earnings}</p>
      <p className='text-xs sm:text-base text-gray-400'>Earnings</p>
    </div>
  </div>

  <div className='flex items-center gap-2 bg-white p-3 sm:p-4 min-w-0 sm:min-w-52 rounded border-2 border-gray-100 cursor-pointer hover:scale-105 transition-all'>
    <img className='w-9 sm:w-14 shrink-0' src={assets.appointments_icon} alt='' />
    <div className='min-w-0'>
      <p className='text-base sm:text-xl font-semibold text-gray-600'>{dashData.appointments}</p>
      <p className='text-xs sm:text-base text-gray-400'>Appointments</p>
    </div>
  </div>

  <div className='flex items-center gap-2 bg-white p-3 sm:p-4 min-w-0 sm:min-w-52 rounded border-2 border-gray-100 cursor-pointer hover:scale-105 transition-all'>
    <img className='w-9 sm:w-14 shrink-0' src={assets.patients_icon} alt='' />
    <div className='min-w-0'>
      <p className='text-base sm:text-xl font-semibold text-gray-600'>{dashData.patients}</p>
      <p className='text-xs sm:text-base text-gray-400'>Patients</p>
    </div>
  </div>

  <div className='flex items-center justify-between gap-2 bg-white p-3 sm:p-4 min-w-0 sm:min-w-52 rounded border-2 border-gray-100'>
    <div className='min-w-0'>
      <p className='text-sm sm:text-lg font-semibold text-gray-700'>Availability</p>
      <p className={`text-xs sm:text-sm ${profileData?.available ? 'text-green-600' : 'text-red-500'}`}>
        {profileData?.available ? 'Available' : 'Unavailable'}
      </p>
    </div>

<button
  onClick={toggleAvailability}
  aria-label='Toggle availability'
  className={`relative shrink-0 w-8 h-5 sm:w-14 sm:h-7 rounded-full transition-colors duration-300 ${
    profileData?.available ? 'bg-green-500' : 'bg-gray-300'
  }`}
>
  <span
    className={`absolute top-1 left-1 w-3 h-3 sm:w-5 sm:h-5 bg-white rounded-full transition-transform duration-300 ${
      profileData?.available ? 'translate-x-3 sm:translate-x-7' : ''
    }`}
  ></span>
</button>
  </div>
</div>
            <div className='bg-white'>
              <div className='flex items-center gap-2.5 px-4 py-4 mt-10 rounded-t border'>
                <img src={assets.list_icon} alt='' />
                <p className='font-semibold'>Latest Bookings</p>
                  </div>
                  <div className='pt-4 border border-t-0'>
                    {
                      dashData.latestAppointments.map((item,index)=>(
                        <div className='flex items-center px-6 py-3 gap-3 hover:bg-gray-100' key={index}>
                          <img className='rounded-full w-10 ' src={item.userData.image} alt='' />
                          <div className='flex-1 text-sm'>
                            <p className='text-gray-800 font-medium'>{item.userData.name}</p>
                            <p className='text-gray-600'>{slotDateFormat(item.slotDate)}</p>
            
                          </div>
                        {
                          item.cancelled
                            ? <p className='text-red-400 text-xs font-medium'>Cancelled</p>
                            : item.isCompleted
                              ? <p className='text-green-400 text-xs font-medium'>Completed</p>
                              : <div className='flex'>
                                  <img
                                    onClick={() => cancelAppointment(item._id)}
                                    className='w-10 cursor-pointer'
                                    src={assets.cancel_icon}
                                    alt=''
                                  />
                                  <img
                                    onClick={() => completeAppointment(item._id)}
                                    className='w-10 cursor-pointer'
                                    src={assets.tick_icon}
                                    alt=''
                                  />
                                </div>
                        }
                          </div>
            
                      ))
                    }
            
                  </div>
            </div>

      
    </div>
  )
}

export default DoctorDashboard
