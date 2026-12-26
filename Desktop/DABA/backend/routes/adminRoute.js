import express from 'express'
import { addDoctor , loginAdmin , allDoctors , appointmentsAdmin, appointmentCancel , adminDashboard, resetPassword, forgotPassword } from '../controllers/adminController.js'
import upload from '../middleware/multer.js'
import authAdmin from '../middleware/authAdmin.js'
import { changeAvailability } from '../controllers/doctorController.js'

const adminRouter = express.Router()

adminRouter.post('/add-doctor' ,authAdmin, upload.single('image'), addDoctor)
adminRouter.post('/login', loginAdmin)
adminRouter.post('/all-doctors',authAdmin, allDoctors)
adminRouter.post('/change-availability',authAdmin, changeAvailability)
adminRouter.get('/appointments',authAdmin,appointmentsAdmin)
adminRouter.get('/cancel-appointment',authAdmin,appointmentCancel)
adminRouter.get('/dashboard',authAdmin,adminDashboard)
adminRouter.post("/forgot-password", forgotPassword);
adminRouter.post("/reset-password/:token", resetPassword);


export default adminRouter