import doctorModel from '../models/doctorModel.js'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import appointmentModel from '../models/appointmentModel.js'
import crypto from "crypto";
import transporter from "../config/nodemailer.js";

const changeAvailability = async (req,res) =>{
    try{
  const {docId} = req.body

  const docData = await doctorModel.findById(docId)

  await doctorModel.findByIdAndUpdate(docId , {available: !docData.available})
res.json({success:true , message:'Availability Changed'})  
}catch(error){

        console.log(error)
        res.json({success:false,message:error.message})
    }

}

const doctorList = async(req,res) =>{

  try{
    const doctors = await doctorModel.find({}).select(['-password', '-email'])
    
    res.json({success:true , doctors})
}catch(error){

        console.log(error)
        res.json({success:false,message:error.message})
    }

}

const loginDoctor = async(req,res)=>{

  try{

    const { email , password} = req.body
    const doctor = await doctorModel.findOne({email})

    if(!doctor){
      return res.json({success:false,message:'Invalid crendentials'})

    }

    const isMatch = await bcrypt.compare(password, doctor.password)

    if(isMatch){
      const token = jwt.sign({id:doctor._id},process.env.JWT_SECRET)
      res.json({success:true,token})
    }else{
       return res.json({success:false,message:'Invalid crendentials'})
      
    }


  }catch(error){
       console.log(error)
        res.json({success:false,message:error.message})

  }

}

const appointmentsDoctor = async (req, res) => {
  try {
    const { docId } = req.body;

    const appointments = await appointmentModel.find({
      docId,
      payment: true,
    });

    res.json({
      success: true,
      appointments,
    });
  } catch (error) {
    console.log(error);
    res.json({
      success: false,
      message: error.message,
    });
  }
};

const appointmentComplete = async(req,res) =>{
  try{

    const { docId , appointmentId } = req.body

    const appointmentData = await appointmentModel.findById(appointmentId)
    if(appointmentData && appointmentData.docId === docId){
      await appointmentModel.findByIdAndUpdate(appointmentId, {isCompleted: true})
return res.json({success:true,message:'Appointment Completed'})    
    }else{
      return res.json({success:false,message:'Mark Failed'})    

    }

  }catch(error){
       console.log(error)
        res.json({success:false,message:error.message})

  }


}

const appointmentCancel = async(req,res) =>{
  try{

    const { docId , appointmentId } = req.body

    const appointmentData = await appointmentModel.findById(appointmentId)
    if(appointmentData && appointmentData.docId === docId){
      await appointmentModel.findByIdAndUpdate(appointmentId, {cancelled: true})
return res.json({success:true,message:'Appointment Cancelled'})    
    }else{
      return res.json({success:false,message:'Cancellation Failed'})    

    }

  }catch(error){
       console.log(error)
        res.json({success:false,message:error.message})

  }


}

const doctorDashboard = async(req,res) =>{
  try{
    const { docId } = req.body
    const appointments = await appointmentModel.find({docId})
    let earnings = 0
    appointments.map((item)=>{
      if(item.isCompleted || item.payment){
        earnings += item.amount
      }
    })

    let patients = []

    appointments.map((item)=>{
      if(!patients.includes(item.userId)){
        patients.push(item.userId)
      }

    })

    const dashData = {
      earnings, 
      appointments: appointments.length,
      patients: patients.length,
      latestAppointments: appointments.reverse().slice(0,5)
    }
    res.json({success:true, dashData})


  }catch(error){
       console.log(error)
        res.json({success:false,message:error.message})

  }

}

const doctorProfile = async(req,res) =>{
  try{

    const { docId} = req.body
    const profileData = await doctorModel.findById(docId).select('-password')

    res.json({success:true, profileData})

  }catch(error){
       console.log(error)
        res.json({success:false,message:error.message})

  }

}

const updateDoctorProfile = async(req,res)=>{
  try{

    const { docId , fees , address , available} = req.body

    await doctorModel.findByIdAndUpdate(docId , {fees , address , available})
   res.json({success:true, message:' Profile Updated'})
 }catch(error){
       console.log(error)
        res.json({success:false,message:error.message})

  }

}

const addPrescription = async (req, res) => {
    try {

        const {
            appointmentId,
            diagnosis,
            medicines,
            advice,
            nextVisit
        } = req.body;
        

        await appointmentModel.findByIdAndUpdate(
            appointmentId,
            {
                prescription: {
                    diagnosis,
                    medicines,
                    advice,
                    nextVisit,
                    prescribedAt: new Date()
                }
            }
        );
        

        res.json({
            success: true,
            message: "Prescription Added Successfully"
        });

    } catch (error) {

        console.log(error);

        res.json({
            success: false,
            message: error.message
        });

    }
}

const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    const doctor = await doctorModel.findOne({ email });

    if (!doctor) {
      return res.json({
        success: false,
        message: "Doctor not found",
      });
    }

const resetToken = crypto.randomBytes(32).toString("hex");

const hashedToken = crypto
  .createHash("sha256")
  .update(resetToken)
  .digest("hex");

doctor.resetPasswordToken = hashedToken;
doctor.resetPasswordExpire = Date.now() + 15 * 60 * 1000;

await doctor.save();

    const resetUrl = `${process.env.CLIENT_URL_ADMIN}/doctor-reset-password/${resetToken}`;

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: doctor.email,
      subject: "Doctor Password Reset",
      html: `
        <h2>Doctor Password Reset</h2>
        <p>Click below to reset your password.</p>
        <a href="${resetUrl}">${resetUrl}</a>
      `,
    });

    res.json({
      success: true,
      message: "Reset link sent successfully.",
    });

  } catch (error) {
    res.json({
      success: false,
      message: error.message,
    });
  }
};

const resetPassword = async (req, res) => {
  try {
    const { password } = req.body;
   const { token } = req.params;

   console.log("Received Token:", token);

const hashedToken = crypto
  .createHash("sha256")
  .update(token)
  .digest("hex");

  console.log("Hashed Received:", hashedToken);

const doctor = await doctorModel.findOne({
  resetPasswordToken: hashedToken,
  resetPasswordExpire: { $gt: Date.now() },
});

    if (!doctor) {
      return res.json({
        success: false,
        message: "Invalid or expired link",
      });
    }

    const salt = await bcrypt.genSalt(10);

    doctor.password = await bcrypt.hash(password, salt);

    doctor.resetPasswordToken = "";
    doctor.resetPasswordExpire = null;

    await doctor.save();

    res.json({
      success: true,
      message: "Password reset successfully.",
    });

  } catch (error) {
    res.json({
      success: false,
      message: error.message,
    });
  }
};

const updateAppointmentStatus = async (req, res) => {
  try {
    const { appointmentId, status } = req.body;

    await appointmentModel.findByIdAndUpdate(appointmentId, {
      status,
    });

    res.json({
      success: true,
      message: `Appointment ${status.toLowerCase()} successfully`,
    });
  } catch (error) {
    console.log(error);
    res.json({
      success: false,
      message: error.message,
    });
  }
};
const acceptAppointment = async (req, res) => {
  try {
    const { docId, appointmentId } = req.body;

    const appointmentData = await appointmentModel.findById(appointmentId);

    if (!appointmentData) {
      return res.json({
        success: false,
        message: "Appointment not found",
      });
    }

    if (appointmentData.docId !== docId) {
      return res.json({
        success: false,
        message: "Unauthorized",
      });
    }

    await appointmentModel.findByIdAndUpdate(appointmentId, {
      accepted: true,
    });

    res.json({
      success: true,
      message: "Appointment accepted",
    });

  } catch (error) {
    console.log(error);
    res.json({
      success: false,
      message: error.message,
    });
  }
};
const cancelAppointment = async (req, res) => {
  try {
    const { appointmentId, reason } = req.body;

    const appointmentData = await appointmentModel.findById(appointmentId);

    if (!appointmentData) {
      return res.json({
        success: false,
        message: "Appointment not found",
      });
    }

    await appointmentModel.findByIdAndUpdate(appointmentId, {
      cancelled: true,
      cancelReason: reason,
    });

    // Release booked slot
    const { docId, slotDate, slotTime } = appointmentData;

    const doctorData = await doctorModel.findById(docId);

    let slots_booked = doctorData.slots_booked;

    slots_booked[slotDate] = slots_booked[slotDate].filter(
      (e) => e !== slotTime
    );

    await doctorModel.findByIdAndUpdate(docId, { slots_booked });

    res.json({
      success: true,
      message: "Appointment Cancelled",
    });
  } catch (error) {
    console.log(error);
    res.json({
      success: false,
      message: error.message,
    });
  }
};


export {changeAvailability , doctorList , loginDoctor
   , appointmentsDoctor , appointmentComplete , appointmentCancel 
   , doctorDashboard , updateDoctorProfile , doctorProfile , addPrescription ,
  forgotPassword , resetPassword , updateAppointmentStatus , acceptAppointment ,
cancelAppointment}