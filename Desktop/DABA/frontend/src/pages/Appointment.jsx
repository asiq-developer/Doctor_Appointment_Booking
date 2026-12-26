import React, { useContext, useEffect, useState, useRef } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { AppContext } from '../context/AppContext'
import { assets } from '../assets/assets'
import RelatedDoctors from '../components/RelatedDoctors.jsx'
import { toast } from 'react-toastify'
import axios from 'axios'

const ScrollRow = ({ children, className = '' }) => {
  const rowRef = useRef(null)

  const scroll = (direction) => {
    const row = rowRef.current
    row.scrollBy({ left: direction * row.clientWidth * 0.7, behavior: 'smooth' })
  }

  const arrowClass =
    'flex-shrink-0 w-8 h-8 rounded-full border border-gray-300 bg-white text-gray-600 hover:bg-primary hover:text-white transition-colors'

  return (
    <div className='flex items-center gap-2 w-full mt-4'>
      <button type='button' aria-label='Scroll left' onClick={() => scroll(-1)} className={arrowClass}>
        &#8249;
      </button>

      <div
        ref={rowRef}
        className={`flex flex-1 min-w-0 items-center overflow-x-auto scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${className}`}
      >
        {children}
      </div>

      <button type='button' aria-label='Scroll right' onClick={() => scroll(1)} className={arrowClass}>
        &#8250;
      </button>
    </div>
  )
}

const Appointment = () => {
  const { docId } = useParams()
  const { doctors, backendUrl, currencySymbol, token, getDoctorsData } = useContext(AppContext)
  const daysOfWeek = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']

  const [docInfo, setDocInfo] = useState(null)
  const [docSlots, setDocSlots] = useState([])
  const [slotIndex, setSlotIndex] = useState(0)
  const [slotTime, setSlotTime] = useState('')
  const [booking, setBooking] = useState(false)
  const [patientDetails, setPatientDetails] = useState({
    name: '',
    age: '',
    gender: '',
    phone: '',
  })
  const [errors, setErrors] = useState({})

  const navigate = useNavigate()

  const fetchdocInfo = async () => {
    const docInfo = doctors.find(doc => doc._id === docId)
    setDocInfo(docInfo)
  }

  const getAvailableSlots = async () => {
    setDocSlots([])

    let today = new Date()
    for (let i = 0; i < 7; i++) {
      let currentDate = new Date(today)
      currentDate.setDate(today.getDate() + i)

      let endTime = new Date(currentDate)
      endTime.setHours(21, 0, 0, 0)
      if (i === 0) {
        currentDate = new Date()
        currentDate.setMinutes(currentDate.getMinutes() < 30 ? 30 : 60, 0, 0)

        if (currentDate.getHours() < 10) {
          currentDate.setHours(10, 0, 0, 0)
        }
      } else {
        currentDate.setHours(10, 0, 0, 0)
      }

      let timeSlots = []

      while (currentDate < endTime) {
        // Skip lunch break (1 PM to 3 PM)
        if (currentDate.getHours() >= 13 && currentDate.getHours() < 15) {
          currentDate.setHours(15, 0, 0, 0)
          continue
        }

        let formattedTime = currentDate.toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        })

        let day = currentDate.getDate()
        let month = currentDate.getMonth() + 1
        let year = currentDate.getFullYear()

        const slotDate = day + '_' + month + '_' + year
        const slotTime = formattedTime

        const now = new Date()
        if (currentDate <= now) {
          currentDate.setMinutes(currentDate.getMinutes() + 30)
          continue
        }

        const isSlotAvailable =
          docInfo.slots_booked[slotDate] &&
          docInfo.slots_booked[slotDate].includes(slotTime)
            ? false
            : true

        if (isSlotAvailable) {
          timeSlots.push({
            datetime: new Date(currentDate),
            time: formattedTime,
          })
        }

        currentDate.setMinutes(currentDate.getMinutes() + 30)
      }
      if (timeSlots.length > 0) {
        setDocSlots(prev => [...prev, timeSlots])
      }
    }
  }

  const timeRef = useRef(null)

  const scrollTime = (direction) => {
    timeRef.current?.scrollBy({ left: direction * 200, behavior: 'smooth' })
  }

  // --- Validation helpers ---
  const handleAgeChange = (e) => {
    const raw = e.target.value.replace(/\D/g, '') // digits only
    if (raw === '') {
      setPatientDetails({ ...patientDetails, age: '' })
      setErrors((prev) => ({ ...prev, age: 'Age is required' }))
      return
    }
    const num = parseInt(raw, 10)
    if (num < 1) {
      setPatientDetails({ ...patientDetails, age: raw })
      setErrors((prev) => ({ ...prev, age: 'Age must be at least 1' }))
    } else if (num > 110) {
      setPatientDetails({ ...patientDetails, age: '110' })
      setErrors((prev) => ({ ...prev, age: 'Age must be 110 or below' }))
    } else {
      setPatientDetails({ ...patientDetails, age: String(num) })
      setErrors((prev) => ({ ...prev, age: '' }))
    }
  }

  const handlePhoneChange = (e) => {
    const raw = e.target.value.replace(/\D/g, '') // digits only
    const limited = raw.slice(0, 10)
    setPatientDetails({ ...patientDetails, phone: limited })

    if (limited.length === 0) {
      setErrors((prev) => ({ ...prev, phone: 'Mobile number is required' }))
    } else if (limited.length < 10) {
      setErrors((prev) => ({ ...prev, phone: 'Mobile number must be exactly 10 digits' }))
    } else {
      setErrors((prev) => ({ ...prev, phone: '' }))
    }
  }

  const handleNameChange = (e) => {
    const value = e.target.value
    setPatientDetails({ ...patientDetails, name: value })
    setErrors((prev) => ({
      ...prev,
      name: value.trim() ? '' : 'Patient name is required',
    }))
  }

  const handleGenderChange = (e) => {
    const value = e.target.value
    setPatientDetails({ ...patientDetails, gender: value })
    setErrors((prev) => ({
      ...prev,
      gender: value ? '' : 'Please select gender',
    }))
  }

  const validatePatientDetails = () => {
    const { name, age, gender, phone } = patientDetails
    const newErrors = {}

    if (!name.trim()) newErrors.name = 'Patient name is required'

    if (!age) {
      newErrors.age = 'Age is required'
    } else if (parseInt(age, 10) < 1 || parseInt(age, 10) > 110) {
      newErrors.age = 'Age must be between 1 and 110'
    }

    if (!gender) newErrors.gender = 'Please select gender'

    if (!phone) {
      newErrors.phone = 'Mobile number is required'
    } else if (!/^\d{10}$/.test(phone)) {
      newErrors.phone = 'Mobile number must be exactly 10 digits'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const bookAppointment = async () => {
    if (!token) {
      toast.warning('Login to book appointment')
      return navigate('/login')
    }

    if (!slotTime) {
      toast.error('Please select a time slot')
      return
    }

    if (!validatePatientDetails()) {
      toast.error('Please fix the highlighted fields')
      return
    }

    try {
      const date = docSlots[slotIndex][0].datetime

      let day = date.getDate()
      let month = date.getMonth() + 1
      let year = date.getFullYear()

      const slotDate = day + '_' + month + '_' + year

      setBooking(true)
      const { data } = await axios.post(
        backendUrl + '/api/user/book-appointment',
        {
          docId,
          slotDate,
          slotTime,
          patientDetails,
        },
        {
          headers: { token },
        }
      )

      if (data.success) {
        toast.success(data.message)
        getDoctorsData()
        navigate('/my-appointments')
      } else {
        toast.error(data.message)
        setBooking(false)
      }
    } catch (error) {
      console.log(error)
      toast.error(error.message)
      setBooking(false)
    }
  }

  useEffect(() => {
    fetchdocInfo()
  }, [doctors, docId])

  useEffect(() => {
    getAvailableSlots()
  }, [docInfo])

  // Reusable input error classes
  const inputBase =
    'w-full mt-1 border rounded-lg px-4 py-2 outline-none focus:border-primary'
  const inputError = 'border-red-500 focus:border-red-500'

  return docInfo && (
    <div>
      <div className='flex flex-col sm:flex-row gap-4'>
        <div>
          <img className='bg-primary w-full sm:max-w-72 rounded-lg' src={docInfo.image} alt='' />
        </div>

        <div className='flex-1 border border-gray-400 rounded-lg p-8 py-7 bg-white mx-2 sm:mx-0 mt-[-80px] sm:mt-0'>
          <p className='flex items-center gap-2 text-2xl font-medium text-gray-900 '>{docInfo.name} <img className='w-5' src={assets.verified_icon} alt='' /></p>
          <div className='flex items-center gap-2 text-sm mt-1 text-gray-600'>
            <p>{docInfo.degree} - {docInfo.speciality}</p>
            <button className='py-0.5 px-2 border text-xs rounded-full'>{docInfo.experience}</button>
          </div>

          <div>
            <p className='flex items-center gap-1 text-sm font-medium text-gray-900 mt-3'>About <img src={assets.info_icon} alt='' /></p>
            <p className='text-sm text-gray-500 max-w-[700px] mt-1 '>{docInfo.about}</p>
          </div>
          <p className='text-gray-500 font-medium mt-4'>
            Appointment fee: <span className='text-gray-600'>{currencySymbol}{docInfo.fees}</span>
          </p>
        </div>
      </div>

      <div className='sm:ml-72 sm:pl-4 mt-4 font-medium text-gray-700'>
        <p>Booking slots</p>
        <div className='flex gap-3 items-center w-full overflow-x-scroll mt-4'>
          {docSlots
            .filter(item => item.length > 0)
            .map((item, index) => (
              <div
                key={index}
                onClick={() => setSlotIndex(index)}
                className={`text-center py-6 min-w-16 rounded-full cursor-pointer ${
                  slotIndex === index
                    ? 'bg-primary text-white'
                    : 'border border-gray-200'
                }`}
              >
                <p>{daysOfWeek[item[0].datetime.getDay()]}</p>
                <p>{item[0].datetime.getDate()}</p>
              </div>
            ))}
        </div>

        <div className='flex items-center gap-2 w-full mt-4'>
          <ScrollRow className="gap-3">
            {docSlots[slotIndex]?.map((item, index) => (
              <p
                key={index}
                onClick={() => setSlotTime(item.time)}
                className={`text-sm font-light flex-shrink-0 px-5 py-2 rounded-full cursor-pointer ${
                  item.time === slotTime
                    ? 'bg-primary text-white'
                    : 'text-gray-400 border border-gray-300'
                }`}
              >
                {item.time.toLowerCase()}
              </p>
            ))}
          </ScrollRow>
        </div>

        <div className="mt-8 border border-gray-200 rounded-xl p-5 bg-white shadow-sm">
          <h2 className="text-lg font-semibold text-gray-800 mb-5">
            👤 Patient Details
          </h2>

          <div className="space-y-4">
            <div>
              <label className="text-sm text-gray-600">
                Patient Name
              </label>
              <input
                type="text"
                placeholder="Enter patient name"
                value={patientDetails.name}
                onChange={handleNameChange}
                onBlur={() =>
                  setErrors((prev) => ({
                    ...prev,
                    name: patientDetails.name.trim() ? '' : 'Patient name is required',
                  }))
                }
                className={`${inputBase} ${errors.name ? inputError : ''}`}
              />
              {errors.name && (
                <p className="text-xs text-red-500 mt-1">{errors.name}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-gray-600">
                  Age
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="Age (1-110)"
                  value={patientDetails.age}
                  onChange={handleAgeChange}
                  onBlur={() => {
                    const { age } = patientDetails
                    if (!age) {
                      setErrors((prev) => ({ ...prev, age: 'Age is required' }))
                    } else if (parseInt(age, 10) < 1 || parseInt(age, 10) > 110) {
                      setErrors((prev) => ({ ...prev, age: 'Age must be between 1 and 110' }))
                    } else {
                      setErrors((prev) => ({ ...prev, age: '' }))
                    }
                  }}
                  className={`${inputBase} ${errors.age ? inputError : ''}`}
                />
                {errors.age && (
                  <p className="text-xs text-red-500 mt-1">{errors.age}</p>
                )}
              </div>

              <div>
                <label className="text-sm text-gray-600">
                  Gender
                </label>
                <select
                  value={patientDetails.gender}
                  onChange={handleGenderChange}
                  onBlur={() =>
                    setErrors((prev) => ({
                      ...prev,
                      gender: patientDetails.gender ? '' : 'Please select gender',
                    }))
                  }
                  className={`${inputBase} ${errors.gender ? inputError : ''}`}
                >
                  <option value="">Select</option>
                  <option>Male</option>
                  <option>Female</option>
                  <option>Other</option>
                </select>
                {errors.gender && (
                  <p className="text-xs text-red-500 mt-1">{errors.gender}</p>
                )}
              </div>
            </div>

            <div>
              <label className="text-sm text-gray-600">
                Mobile Number
              </label>
              <input
                type="tel"
                inputMode="numeric"
                placeholder="9876543210"
                maxLength={10}
                value={patientDetails.phone}
                onChange={handlePhoneChange}
                onBlur={() => {
                  const { phone } = patientDetails
                  if (!phone) {
                    setErrors((prev) => ({ ...prev, phone: 'Mobile number is required' }))
                  } else if (!/^\d{10}$/.test(phone)) {
                    setErrors((prev) => ({ ...prev, phone: 'Mobile number must be exactly 10 digits' }))
                  } else {
                    setErrors((prev) => ({ ...prev, phone: '' }))
                  }
                }}
                className={`${inputBase} ${errors.phone ? inputError : ''}`}
              />
              {errors.phone && 
                <p className="text-xs text-red-500 mt-1">{errors.phone}</p>
              }
            </div>
          </div>
        </div>

        <button
          onClick={bookAppointment}
          disabled={booking}
          className="bg-primary text-white text-xs sm:text-sm font-light px-8 sm:px-14 py-2.5 sm:py-3 rounded-full my-6 flex items-center justify-center gap-2 disabled:opacity-70"
        >
          {booking ? (
            <>
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              Booking...
            </>
          ) : (
            'Book Appointment'
          )}
        </button>
      </div>

      <RelatedDoctors docId={docId} speciality={docInfo.speciality} />
    </div>
  )
}

export default Appointment