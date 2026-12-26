import React, { useContext, useMemo } from 'react'
import { AppContext } from '../context/AppContext'
import axios from 'axios'
import { toast } from 'react-toastify'
import { useEffect } from 'react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import PatientPrescriptionModal from '../components/PatientPrescriptionModal'
import { FaStar } from "react-icons/fa";
import RatingModal from '../components/RatingModal'

const MyAppointments = () => {

  const { backendUrl , token , getDoctorsData } = useContext(AppContext)
 
const [appointments , setAppointments] = useState([])
const [loading, setLoading] = useState(true);
const [statusFilter, setStatusFilter] = useState('all')
const [search, setSearch] = useState('')
const [fromDate, setFromDate] = useState('')
const [toDate, setToDate] = useState('')
const [sortBy, setSortBy] = useState('booked')
const [showPrescription, setShowPrescription] = useState(false);
const [selectedAppointment, setSelectedAppointment] = useState(null);
const [showRating, setShowRating] = useState(false);


const [stars, setStars] = useState(0);
const [review, setReview] = useState("");

// slotDate is "d_m_yyyy" -> real Date
const parseSlotDate = (slotDate) => {
  const [d, m, y] = slotDate.split('_').map(Number)
  return new Date(y, m - 1, d)
}

const openPrescription = (appointment) => {
    setSelectedAppointment(appointment);
    setShowPrescription(true);
};

const getStatus = (item) => {
  if (item.cancelled) return 'cancelled'
  if (item.isCompleted) return 'completed'
  if (item.payment) return 'paid'
  return 'unpaid'
}

const statusOptions = [
  { key: 'all', label: 'All' },
  { key: 'unpaid', label: 'Unpaid' },
  { key: 'paid', label: 'Paid' },
  { key: 'completed', label: 'Completed' },
  { key: 'cancelled', label: 'Cancelled' },
]

const counts = useMemo(() => {
  const c = { all: appointments.length, unpaid: 0, paid: 0, completed: 0, cancelled: 0 }
  appointments.forEach((a) => { c[getStatus(a)]++ })
  return c
}, [appointments])

const openRating = (appointment) => {
    setSelectedAppointment(appointment);
    setShowRating(true);
}

const filteredAppointments = useMemo(() => {
  const q = search.trim().toLowerCase()
  const from = fromDate ? new Date(fromDate + 'T00:00:00') : null
  const to = toDate ? new Date(toDate + 'T00:00:00') : null

  let list = appointments.filter((item) => {
    if (statusFilter !== 'all' && getStatus(item) !== statusFilter) return false

    if (q) {
      const text = `${item.docData.name} ${item.docData.speciality}`.toLowerCase()
      if (!text.includes(q)) return false
    }

    const date = parseSlotDate(item.slotDate)
    if (from && date < from) return false
    if (to && date > to) return false

    return true
  })

  if (sortBy !== 'booked') {
    list = [...list].sort((a, b) => {
      const diff = parseSlotDate(a.slotDate) - parseSlotDate(b.slotDate)
      return sortBy === 'newest' ? -diff : diff
    })
  }
  return list
}, [appointments, statusFilter, search, fromDate, toDate, sortBy])

const hasActiveFilters = statusFilter !== 'all' || search || fromDate || toDate || sortBy !== 'booked'

const clearFilters = () => {
  setStatusFilter('all')
  setSearch('')
  setFromDate('')
  setToDate('')
  setSortBy('booked')
}

const months = [
  " ",
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec"
];


const slotDateFormat = (slotDate) =>{
  
  const dateArray = slotDate.split('_')
  return dateArray[0]+" "+months[Number(dateArray[1])]+" "+dateArray[2]
  
}
const navigate = useNavigate()

const getUserAppointments = async () => {
  try {
    setLoading(true);

    const { data } = await axios.get(
      backendUrl + '/api/user/appointments',
      { headers: { token } }
    );

    if (data.success) {
      setAppointments(data.appointments.reverse());
    }
  } catch (error) {
    console.log(error);
    toast.error(error.message);
  } finally {
    setLoading(false);
  }
};
const cancelAppointment = async(appointmentId) =>{

  try{
   const {data} = await axios.post(backendUrl+'/api/user/cancel-appointment',{appointmentId} , {headers:{token}})
    

   if(data.success){
    toast.success(data.message)
    getUserAppointments()
    navigate('/my-appointments')
   }else{
    toast.error(data.message)
   }

  }
  catch(error){
  console.log(error);
  toast.error(error.message)
  

}
  


}



const initPay = (order)=>{

  const options = {
key: import.meta.env.VITE_RAZORPAY_KEY_ID,
    amount: order.amount,
    currency: order.currency,
    name:'Appointment Payment',
    description:'Appointment Payment',
    order_id: order.id,
    receipt: order.receipt,
    handler: async(response)=>{

    console.log(response);

    try{

      const {data} = await axios.post(backendUrl+'/api/user/verifyRazorpay',response,{headers:{token}})
if(data.success){
  getUserAppointments()

}
    }catch(error){

    }
    
    }
  }

  const rzp = new window.Razorpay(options)
  rzp.open()

}


const appointmentRazorpay = async(appointmentId)=>{

  try{

    const {data} = await axios.post(backendUrl + '/api/user/payment-razorpay',{appointmentId} , {headers:{token}})

      if(data.success){
       initPay(data.order)
        
      }
    

  }catch(error){
      console.log(error);
  toast.error(error.message);

  }



}

useEffect(()=>{
  if(token){
    getUserAppointments()
  }

},[token])

return (
  <div>
    <p className="pb-3 mt-12 font-medium text-zinc-700 border-b">
      My Appointments
    </p>
    <div className="py-4 border-b flex flex-col gap-3">
  {/* Status chips */}
  <div className="flex flex-wrap gap-2">
    {statusOptions.map(({ key, label }) => (
      <button
        key={key}
        onClick={() => setStatusFilter(key)}
        className={`px-3 py-1 text-xs sm:text-sm rounded-full border transition-all ${
          statusFilter === key
            ? 'bg-primary text-white border-primary'
            : 'text-zinc-600 hover:bg-indigo-50'
        }`}
      >
        {label} ({counts[key]})
      </button>
    ))}
  </div>

  {/* Search, dates, sort */}
  <div className="flex flex-col sm:flex-row gap-2 sm:items-center text-sm">
    <input
      type="text"
      value={search}
      onChange={(e) => setSearch(e.target.value)}
      placeholder="Search doctor or speciality"
      className="border rounded px-3 py-1.5 sm:w-64"
    />
    <div className="flex items-center gap-2">
      <input
        type="date"
        value={fromDate}
        max={toDate || undefined}
        onChange={(e) => setFromDate(e.target.value)}
        className="border rounded px-2 py-1.5"
      />
      <span className="text-zinc-500">to</span>
      <input
        type="date"
        value={toDate}
        min={fromDate || undefined}
        onChange={(e) => setToDate(e.target.value)}
        className="border rounded px-2 py-1.5"
      />
    </div>
    <select
      value={sortBy}
      onChange={(e) => setSortBy(e.target.value)}
      className="border rounded px-2 py-1.5"
    >
      <option value="booked">Recently booked</option>
      <option value="newest">Appointment date: newest</option>
      <option value="oldest">Appointment date: oldest</option>
    </select>
    {hasActiveFilters && (
      <button onClick={clearFilters} className="text-primary underline text-sm">
        Clear filters
      </button>
    )}
  </div>
</div>

    <div>
      {loading ? (
        [...Array(3)].map((_, index) => (
          <div
            key={index}
            className="grid grid-cols-[1fr_2fr] gap-4 sm:flex sm:gap-6 py-2 border-b h-44 items-center justify-center"
          >
            <div className="w-10 h-10 border-4 border-blue-200 border-t-primary rounded-full animate-spin"></div>
          </div>
        ))
      ) : filteredAppointments.length > 0 ? (
  filteredAppointments.map((item, index) => (
      
          <div
            key={index}
            className="grid grid-cols-[1fr_2fr] gap-4 sm:flex sm:gap-6 py-2 border-b"
          >

            <div>
              <img className='w-32 bg-indigo-50 ' src={item.docData.image} alt='' />
            </div>

            <div className='flex-1 text-sm text-zinc-600'>
              <p className='text-neutral-800 font-semibold '>{item.docData.name}</p>
              <p>{item.docData.speciality}</p>
              <p className="text-zinc-700 font-medium mt-2">Patient Details</p>

<div className="mt-1 space-y-1 text-xs">
  <p>
    <span className="font-medium">Name:</span>{" "}
    {item.patientDetails?.name}
  </p>

  <p>
    <span className="font-medium">Age:</span>{" "}
    {item.patientDetails?.age} Years
  </p>

  <p>
    <span className="font-medium">Gender:</span>{" "}
    {item.patientDetails?.gender}
  </p>

  <p>
    <span className="font-medium">Phone:</span>{" "}
    {item.patientDetails?.phone}
  </p>
</div>

<p className="text-sm mt-3">
  <span className="font-medium text-neutral-700">
    Date & Time:
  </span>{" "}
  {slotDateFormat(item.slotDate)} | {item.slotTime}
</p>
         
            </div>
            <div>


              </div>
        <div className='flex flex-col gap-2 justify-end'>
  {!item.cancelled && item.payment && !item.isCompleted && (
    <button className='sm:min-w-48 py-2 border rounded text-stone-500 bg-indigo-50'>Paid</button>
  )}

  {!item.cancelled && !item.payment && !item.isCompleted && (
    <button onClick={() => appointmentRazorpay(item._id)} className='text-sm text-stone-500 text-center sm:min-w-48 py-2 border hover:bg-primary hover:text-white transition-all duration-300'>Pay Online</button>
  )}

  {!item.cancelled && !item.isCompleted && (
    <button onClick={() => cancelAppointment(item._id)} className='text-sm text-stone-500 text-center sm:min-w-48 py-2 border hover:bg-red-600 hover:text-white transition-all duration-300'>Cancel Appointment</button>
  )}

  {item.cancelled && !item.isCompleted && (
    <button className='sm:min-w-48 px-2 py-2 border border-red-500 rounded text-red-500'>Appointment Cancelled</button>
  )}

  {item.isCompleted && (
    <div className="flex flex-col gap-2">
    <button className="sm:min-w-48 py-2 border border-green-500 rounded text-green-500">
    Completed
</button>

      {item.prescription?.prescribedAt && (
        <button onClick={() => openPrescription(item)} className="bg-primary text-white py-2 rounded">
          View Prescription
        </button>
      )}


{!item.rating?.createdAt ? (
    <button
        onClick={() => openRating(item)}
        className="sm:min-w-48 py-2 bg-yellow-500 text-white rounded"
    >
        ⭐ Rate Doctor
    </button>
) : (
    <div className="sm:min-w-48 py-2 border border-yellow-500 rounded text-yellow-500 text-center">
        ⭐ {item.rating.stars}/5 Rated
    </div>
)}
    </div>
  )}
</div>

            

          </div>
        ))
      ) : (
        <div className="flex justify-center items-center h-60">
          <p className="text-gray-500 text-lg font-medium">
            No appointments found.
          </p>
        </div>
      )}
    </div>
    {showPrescription && selectedAppointment && (
    <PatientPrescriptionModal
        appointment={selectedAppointment}
        onClose={() => setShowPrescription(false)}
    />
)}


{showRating && selectedAppointment && (
<RatingModal
    appointment={selectedAppointment}
    getUserAppointments={getUserAppointments}
    onClose={() => setShowRating(false)}
/>
)}
  </div>
);
}

export default MyAppointments