import React from 'react'
import { useContext } from 'react'
import { DoctorContext } from '../../context/DoctorContext'
import { useEffect } from 'react'
import { AppContext } from '../../context/AppContext'
import { assets } from '../../assets/assets'
import PrescriptionModal from '../../components/PrescriptionModal'
import { useState } from 'react'


const DoctorAppointments = () => {

  const [showPrescription, setShowPrescription] = useState(false);
const [selectedAppointment, setSelectedAppointment] = useState(null);
const [statusFilter, setStatusFilter] = useState('All')
const [showCancelModal, setShowCancelModal] = useState(false);
const [cancelReason, setCancelReason] = useState("");
const [search, setSearch] = useState({
  name: '',
  age: '',
  fromDate: '',
  toDate: '',
  time: ''
})
const handleSearch = (e) => setSearch({ ...search, [e.target.name]: e.target.value })
const [sortBy, setSortBy] = useState('Latest')
    const { dToken , appointments , getAppointments , completeAppointment , cancelAppointment ,   acceptAppointment
} = useContext(DoctorContext)
    const {calculateAge, slotDateFormat, currency} = useContext(AppContext)

    const openPrescription = (appointment) => {
    setSelectedAppointment(appointment);
    setShowPrescription(true);
}
    useEffect(()=>{
        if(dToken){
            getAppointments()
        }

    },[dToken])
const getStatus = (item) => {
  if (item.cancelled) return "Cancelled";
  if (item.isCompleted) return "Completed";
  if (item.accepted) return "Accepted";
  return "Pending";
};
const toInputDate = (slotDate) => {
  const [day, month, year] = slotDate.split('_')
  return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`
}

const today = new Date();
today.setHours(0, 0, 0, 0);

const canComplete = (item) => {
  const [day, month, year] = item.slotDate.split("_");

  const appointmentDateTime = new Date(
    `${year}-${month}-${day} ${item.slotTime}`
  );

  // Allow completion after 12 minutes
appointmentDateTime.setMinutes(
  appointmentDateTime.getMinutes() + 15
);

  return new Date() >= appointmentDateTime;
};

const canCancel = (item) => {
  const [day, month, year] = item.slotDate.split("_");

  const appointmentEnd = new Date(
    `${year}-${month}-${day} ${item.slotTime}`
  );

  // Allow cancel until 30 minutes
  appointmentEnd.setMinutes(
    appointmentEnd.getMinutes() + 30
  );

  return new Date() < appointmentEnd;
};



const openCancelModal = (appointment) => {
    setSelectedAppointment(appointment);
    setCancelReason("");
    setShowCancelModal(true);
};

const submitCancel = () => {
    if (!cancelReason.trim()) return;

    cancelAppointment(selectedAppointment._id, cancelReason);

    setShowCancelModal(false);
};

const filtered = [...appointments]
  .reverse()
  .filter((item) => {
    const appointmentDate = new Date(toInputDate(item.slotDate));
    appointmentDate.setHours(0, 0, 0, 0);

    const isUpcoming =
      !item.cancelled &&
      !item.isCompleted &&
      appointmentDate >= today;

    const isPast =
      item.cancelled ||
      item.isCompleted ||
      appointmentDate < today;

const statusMatch =
  statusFilter === "All"
    ? true
    : statusFilter === "Upcoming"
    ? isUpcoming
    : getStatus(item) === statusFilter;

return (
  statusMatch &&
  (item.patientDetails?.name || item.userData?.name)
    .toLowerCase()
    .includes(search.name.trim().toLowerCase()) &&
  (!search.age ||
    String(item.patientDetails?.age || calculateAge(item.userData?.dob)) === search.age) &&
  (!search.fromDate || toInputDate(item.slotDate) >= search.fromDate) &&
  (!search.toDate || toInputDate(item.slotDate) <= search.toDate) &&
  item.slotTime.toLowerCase().includes(search.time.trim().toLowerCase())
);
  });
  console.log(statusFilter);
const sorters = {
  'Patient Name': (a, b) =>
    (a.patientDetails?.name || a.userData?.name).localeCompare(
      b.patientDetails?.name || b.userData?.name
    ),

  'Age': (a, b) =>
    Number(a.patientDetails?.age || calculateAge(a.userData?.dob)) -
    Number(b.patientDetails?.age || calculateAge(b.userData?.dob)),

  'Date & Time': (a, b) =>
    new Date(toInputDate(a.slotDate)) -
    new Date(toInputDate(b.slotDate))
};

const clearFilters = () => {
  setSearch({
    name: '',
    age: '',
    fromDate: '',
    toDate: '',
    time: ''
  });

  setStatusFilter('All');
};

if (sorters[sortBy]) filtered.sort(sorters[sortBy])

  console.log(appointments);
return (
  <div className='w-full max-w-6xl m-5'>
<div className='flex flex-wrap items-center justify-between gap-3 mb-3'>
  <p className='text-lg font-medium'>All Appointments</p>

<div className='flex flex-wrap gap-2 text-sm'>
      <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className='border rounded px-3 py-1.5 bg-white'>
      {['All', 'Upcoming' , 'Pending',  'Accepted',  'Completed', 'Cancelled'].map(option => <option key={option}>{option}</option>)}
    </select>

 <input name='name' value={search.name} onChange={handleSearch} placeholder='Patient name...' className='border rounded px-3 py-1.5 w-40' />
<input name='age' type='number' min='0' value={search.age} onChange={handleSearch} placeholder='Age' className='border rounded px-3 py-1.5 w-20' />
<div className="flex items-center gap-2">
  <input
    name="fromDate"
    type="date"
    value={search.fromDate}
    onChange={handleSearch}
    className="border rounded px-3 py-1.5"
  />

  <span className="text-gray-500">to</span>

  <input
    name="toDate"
    type="date"
    value={search.toDate}
    onChange={handleSearch}
    className="border rounded px-3 py-1.5"
  />
</div>
<input name='time' value={search.time} onChange={handleSearch} placeholder='Time (10:30)' className='border rounded px-3 py-1.5 w-32' />
  <button
  type='button'
  onClick={clearFilters}
  className='border border-primary text-primary rounded px-4 py-1.5 hover:bg-primary hover:text-white'
>
  Clear
</button>
  </div>
  
</div>
    <div className='bg-white border rounded text-sm max-h-[80vh] min-h-[50vh] overflow-y-scroll'>

   <div className='max-sm:hidden grid grid-cols-[0.5fr_2.5fr_1fr_1fr_1fr_3fr_1fr_1fr] gap-1 py-3 px-6 border-b'>
  <p>#</p>
  <p>Patient</p>
  <p>Gender</p>
  <p>Age</p>
  <p>Payment</p>
  <p>Date & Time</p>
  <p>Fees</p>
  <p>Action</p>
</div>
      {filtered.length === 0 && (
  <p className='text-center text-gray-400 py-10'>No appointments found</p>
)}

{filtered.map((item, index) => (
  <div
    key={item._id}
    className="flex flex-wrap justify-between max-sm:gap-5 max-sm:text-base sm:grid grid-cols-[0.5fr_2.5fr_1fr_1fr_1fr_3fr_1fr_1fr] gap-1 items-center text-gray-500 py-3 px-6 border-b hover:bg-gray-50"
  >
    <p className="max-sm:hidden">{index + 1}</p>

    {/* Patient */}
    <div className="flex flex-col">
<p className="font-medium">
  {item.patientDetails?.name || item.userData?.name}
</p>

<p className="text-xs text-gray-400">
  Booked by {item.userData?.name}
</p>
    </div>

    {/* Gender */}
<p>{item.patientDetails?.gender || "-"}</p>
    {/* Age */}
<p>
  {item.patientDetails?.age || calculateAge(item.userData?.dob)}
</p>
    {/* Payment */}
    <div>
      <p className="inline-block border border-primary text-primary text-xs px-2 py-0.5 rounded-full">
        {item.payment ? "Online" : "Cash"}
      </p>
    </div>

    {/* Date & Time */}
    <p>
      {slotDateFormat(item.slotDate)}, {item.slotTime}
    </p>

    {/* Fees */}
    <p>
      {currency}
      {item.amount}
    </p>

    {/* Action */}
{item.cancelled ? (

  <div>
    <p className="text-red-500 text-xs font-medium">
      Cancelled
    </p>

    {item.cancelReason && (
      <p className="text-gray-500 text-xs mt-1">
        {item.cancelReason}
      </p>
    )}
  </div>


 ) : item.accepted ? (

  <div className="flex flex-col gap-2">

  {canComplete(item) ? (
    <button
      onClick={() => completeAppointment(item._id)}
      className="bg-primary text-white px-3 py-1 rounded text-xs"
    >
      Complete
    </button>
  ) : (
    <p className="text-blue-500 text-xs">
  Appointment in Progress
    </p>
  )}

  {canCancel(item) && (
    <button
      onClick={() => openCancelModal(item)}
      className="bg-red-600 text-white px-3 py-1 rounded text-xs"
    >
      Cancel
    </button>
  )}

</div>

) : (
    <div className="flex gap-2">
      <button
          onClick={() => acceptAppointment(item._id)}
          className="bg-green-600 text-white px-3 py-1 rounded text-xs"
      >
          Accept
      </button>

      <button
          onClick={() => cancelAppointment(item._id)}
          className="bg-red-600 text-white px-3 py-1 rounded text-xs"
      >
          Cancel
      </button>
  </div>

)}
  </div>
))}
    </div>
    {showPrescription && (
    <PrescriptionModal
        appointment={selectedAppointment}
        onClose={() => setShowPrescription(false)}
    />
)}
{showCancelModal && (
<div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
    <div className="bg-white rounded-lg p-6 w-96">

        <h2 className="text-lg font-semibold mb-3">
            Cancel Appointment
        </h2>

        <textarea
            rows="4"
            value={cancelReason}
            onChange={(e)=>setCancelReason(e.target.value)}
            placeholder="Reason for cancellation..."
            className="border w-full rounded p-2"
        />

        <div className="flex justify-end gap-2 mt-4">
            <button
                onClick={()=>setShowCancelModal(false)}
                className="px-4 py-2 border rounded"
            >
                Close
            </button>

            <button
                onClick={submitCancel}
                className="px-4 py-2 bg-red-600 text-white rounded"
            >
                Cancel Appointment
            </button>
        </div>

    </div>
</div>
)}
  </div>
)
}

export default DoctorAppointments
