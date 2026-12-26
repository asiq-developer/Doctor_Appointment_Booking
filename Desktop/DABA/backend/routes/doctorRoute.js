import express from 'express'
import { appointmentsDoctor, doctorList , loginDoctor ,
     appointmentCancel , appointmentComplete , doctorDashboard , doctorProfile , updateDoctorProfile, 
     addPrescription,
     updateAppointmentStatus,
     acceptAppointment} from '../controllers/doctorController.js'
import authDoctor from '../middleware/authDoctor.js'
import { forgotPassword, resetPassword } from '../controllers/doctorController.js'

const doctorRouter = express.Router()

doctorRouter.get('/list', doctorList )
doctorRouter.post('/login',loginDoctor)
doctorRouter.get('/appointments',authDoctor, appointmentsDoctor)
doctorRouter.post('/complete-appointment', authDoctor , appointmentComplete)
doctorRouter.post('/cancel-appointment', authDoctor , appointmentCancel)
doctorRouter.get('/dashboard', authDoctor , doctorDashboard)
doctorRouter.get('/profile', authDoctor , doctorProfile)
doctorRouter.post('/update-profile', authDoctor , updateDoctorProfile)
doctorRouter.post('/add-prescription', authDoctor, addPrescription)
doctorRouter.post("/forgot-password", forgotPassword);
doctorRouter.post("/reset-password/:token", resetPassword);
doctorRouter.post("/update-status", authDoctor, updateAppointmentStatus);
doctorRouter.post("/accept-appointment", authDoctor, acceptAppointment);


export default doctorRouter