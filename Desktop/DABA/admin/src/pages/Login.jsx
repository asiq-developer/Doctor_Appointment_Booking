import React, { useContext, useState } from 'react'
import {assets} from '../assets/assets.js'
import { AdminContext } from '../context/AdminContext.jsx'
import axios from 'axios'
import { toast } from 'react-toastify'
import { DoctorContext } from '../context/DoctorContext.jsx'

const Login = () => {

    const [state , setState] = useState('Admin')
    const [email ,setEmail] = useState('')
    const [password ,setPassword] = useState('')
    const [showPassword, setShowPassword] = useState(false);
  //  const {setAToken , backendUrl}   = useContext(AdminContext) 
    const { setAToken, backendUrl } = useContext(AdminContext)
    const {setDToken} = useContext(DoctorContext)


    const onSubmitHandler = async(event) =>{
event.preventDefault()
try{
  if (state === 'Admin') {
  //  const {data} = await axios.post(backendUrl+'/api/admin/login',{email,password})
  const { data } = await axios.post(
    'http://localhost:4000/api/admin/login',
    { email, password }
)

    if (data.success) {
      toast.success('Login successful!')
      localStorage.setItem('aToken', data.token)
      setAToken(data.token);
      
    }else {
    toast.error(data.message)
    }

    
  }else{

    const {data} = await axios.post(backendUrl + '/api/doctor/login',{email,password})


    if (data.success) {
      toast.success('Login successful!')
      localStorage.setItem('dToken', data.token)
      setDToken(data.token);
      
    }else {
    toast.error(data.message)
    }
  

  }

}catch (error){
  console.log(error);
  console.log(error.response?.data);
  toast.error(error.response?.data?.message || error.message);

}

    }
    

  return (
    <form onSubmit={onSubmitHandler} className='min-h-[80vh] flex items-center'>
        <div className='flex flex-col gap-3 m-auto items-start p-8 min-w-[340px] sm:min-w-96 border rounded-xl text-[#5E5E5E] text-sm shadow-lg'>
            <p className='text-2xl font-semibold m-auto'><span className='text-primary'> {state}</span> Login</p>
             <div className='w-full '>
      <p>
        Email
        </p>
<input onChange={(e)=>setEmail(e.target.value)} value={email} type='email' className='border border-[#DADADA] rounded w-full p-2 mt-1' required />

        </div>

<div className="w-full">
  <p>Password</p>

  <div className="relative">
    <input
      type={showPassword ? "text" : "password"}
      value={password}
      onChange={(e) => setPassword(e.target.value)}
      className="border border-[#DADADA] rounded w-full p-2 mt-1 pr-16"
      required
    />

    <button
      type="button"
      onClick={() => setShowPassword(!showPassword)}
      className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-blue-600"
    >
      {showPassword ? "Hide" : "Show"}
    </button>
  </div>
</div>
   <button className='bg-primary text-white w-full py-2 rounded-md text-base'>Login</button>

     {
      state === 'Admin' 
      ? <p> Doctor Login? <span className='text-primary underline cursor-pointer' onClick={()=>setState('Doctor')} >Click here</span></p>
      : <p>  Admin Login? <span  className='text-primary underline cursor-pointer' onClick={()=>setState('Admin')} >Click here</span></p>
     }

      
        </div>
      
    </form>
  )
}

export default Login
