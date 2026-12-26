import { createContext, useState, useEffect } from "react";
import { doctors } from "../assets/assets";
import { Children } from "react";
import axios from 'axios'
import { toast } from "react-toastify";

export const AppContext = createContext()

const AppContextProvider = ({ children }) => {

    const currencySymbol = '₹'
    const backendUrl = import.meta.env.VITE_BACKEND_URL
   const [doctors , setDoctors] = useState([])
   const [token , setToken] = useState(localStorage.getItem('token')?localStorage.getItem('token'):false)
   const [userData , setUserData] = useState(false) 

    const getDoctorsData = async() =>{
        try{

            const {data} = await axios.get(backendUrl + '/api/doctor/list')

            if(data.success){
                setDoctors(data.doctors)

            
            }else{
                toast.error(data.message)
            }

        }
        catch(error){
            console.log(error);
            toast.error(error.message)
            

        }
    }

 const slotDateFormat = (slotDate) => {
    if (!slotDate) return ''
    const [day, month, year] = slotDate.split('_').map(Number)

    return new Date(year, month - 1, day).toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
    })
}

    const loadUserProfileData = async() =>{

        try{

            const {data} = await axios.get(backendUrl + '/api/user/get-profile' , {headers:{token}})
             if(data.success){
                setUserData(data.userData)
             }else{
                toast.error(data.message)
             }

        }  
          catch(error){
            console.log(error);
            toast.error(error.message)
            

        }

    }

            const value = { doctors , currencySymbol , getDoctorsData , 
                 token , setToken , backendUrl , setUserData ,userData , loadUserProfileData,
                slotDateFormat}


        useEffect(()=>{
getDoctorsData()
        },[])

        useEffect(()=>{

            if(token){
                loadUserProfileData()
            }
            else{
                setUserData(false)

            }

        },[token])
    

    return (
        <AppContext.Provider value={value}>
            {children}
        </AppContext.Provider>
    )
}

export default AppContextProvider