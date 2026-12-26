import axios from "axios";
import { useState } from "react";
import { createContext } from "react";
import { toast } from "react-toastify";

export const DoctorContext = createContext()
 
const DoctorContextProvider = (props) => { 


const backendurl = import.meta.env.VITE_BACKEND_URL

const [dToken, setDToken] = useState(localStorage.getItem('dToken')?localStorage.getItem('dToken'):'')
const [appointments, setAppointments] = useState([])
const[dashData, setDashData] = useState(false)
const [profileData , setProfileData] = useState(false)

const getAppointments = async()=>{

    try{

        const {data} = await axios.get(backendurl+'/api/doctor/appointments', {headers:{dToken}})

if(data.success){
    setAppointments(data.appointments)
    console.log(data.appointments);
    


}else{
    toast.error(data.message)
}

    }catch(error){

        console.log(error)
        toast.error(error.message);
        
    }
}

const completeAppointment = async (appointmentId) =>{

    try{
        const { data } = await axios.post(backendurl+ '/api/doctor/complete-appointment',{appointmentId},{headers:{dToken}})
if(data.success){
    toast.success(data.message)
    getAppointments()
}else{
    toast.error(error.message)
}
      }catch(error){

        console.log(error)
        toast.error(error.message);
        
    }

}

const formatDate = (slotDate) => {
  if (!slotDate) return ''
  const [day, month, year] = slotDate.split('_').map(Number)

  return new Date(year, month - 1, day).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  })
}




const getDashData = async()=>{
    try{
        const {data} = await axios.get(backendurl + '/api/doctor/dashboard', {headers:{dToken}})
        if(data.success){
            setDashData(data.dashData)
            console.log(data.dashData);
            
        } else{
            toast.error(data.message)
        }

    }catch(error){

        console.log(error)
        toast.error(error.message);
        
    }
}

const updateAppointmentStatus = async (appointmentId, status) => {
  try {
    const { data } = await axios.post(
      backendurl + "/api/doctor/update-status",
      { appointmentId, status },
      { headers: { dtoken } }
    );

    if (data.success) {
      toast.success(data.message);
      getAppointments();
    } else {
      toast.error(data.message);
    }
  } catch (error) {
    toast.error(error.message);
  }
};

const getProfileData = async()=>{
    try{

        const { data} = await axios.get(backendurl+'/api/doctor/profile',{headers:{dToken}})
if(data.success){
    setProfileData(data.profileData)
    console.log(data.profileData);
    
}
     }catch(error){

        console.log(error)
        toast.error(error.message);
        
    }

}
const acceptAppointment = async (appointmentId) => {
  try {
    const { data } = await axios.post(
      backendurl + "/api/doctor/accept-appointment",
      { appointmentId },
      { headers: { dtoken: dToken } }
    );

    if (data.success) {
      toast.success(data.message);
      getAppointments();
    } else {
      toast.error(data.message);
    }
  } catch (error) {
    console.log(error);
    toast.error(error.message);
  }
};

const cancelAppointment = async (appointmentId, reason) => {
  try {
    const { data } = await axios.post(
      backendurl + "/api/doctor/cancel-appointment",
      {
        appointmentId,
        reason,
      },
      {
        headers: { dtoken: dToken },
      }
    );

    if (data.success) {
      toast.success(data.message);
      getAppointments();
    } else {
      toast.error(data.message);
    }
  } catch (error) {
    console.log(error);
    toast.error(error.message);
  }
};

    const value = {
        dToken , setDToken,backendurl,
        appointments,setAppointments,
        getAppointments,completeAppointment,
         dashData, setDashData, getDashData,
        profileData, setProfileData, getProfileData,
        formatDate, updateAppointmentStatus, acceptAppointment ,
        cancelAppointment



    }
    return (
        <DoctorContext.Provider value={value}>
            {props.children}
        </DoctorContext.Provider>
    )
}

export default DoctorContextProvider