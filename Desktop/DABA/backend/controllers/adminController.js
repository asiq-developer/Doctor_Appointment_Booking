import validator from  'validator'
import bcrypt from 'bcrypt'
import {v2 as cloudinary } from 'cloudinary'
import doctorModel from '../models/doctorModel.js'
import jwt from 'jsonwebtoken'
import appointmentModel from '../models/appointmentModel.js'
import userModel from '../models/userModel.js'
import crypto from "crypto";
import transporter from "../config/nodemailer.js";
import adminModel from "../models/adminModel.js";

//api for adding doctor
const addDoctor = async (req,res) => {

    try{

       const { name , email, password , speciality , degree , experience , address , about , fees} = req.body
    const imageFile = req.file
     //checking for all data to add doctor
     if(!name || !email || !password || !speciality || !degree || !experience || !address || !about || !fees){
        return res.json({success:false , message:"Missing Details"})

     }
     //validating email format

     if(!validator.isEmail(email)){
          return res.json({success:false , message:"Enter a Valid Email"})


     }

     //validating strong password
     if(password.length < 8){
          return res.json({success:false , message:"Please Enter a strong password"})

     }
       
     //hasing doctor password
     const salt = await bcrypt.genSalt(10)
     const hashedPassword = await bcrypt.hash(password , salt)

     // upload image to cloudinary
     const imageUpload = await cloudinary.uploader.upload(imageFile.path , {resource_type:"image"})
    const imageUrl = imageUpload.secure_url 

    const doctorData = {
        name,
        email,
        image:imageUrl,
        password:hashedPassword,
        speciality,
        degree,
        experience,
        about,
        fees,
        address:JSON.parse(address),
        date:Date.now()
    }

    const newDoctor = new doctorModel(doctorData)
    await newDoctor.save()

    res.json({success:true,message:"Doctor Added"})
     

     
    

    } catch(error){
console.log(error);
res.json({success:false , message:error.message})

     }

}

//API for admin login
const loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;

    const admin = await adminModel.findOne({ email });

    if (!admin) {
      return res.json({
        success: false,
        message: "Admin not found",
      });
    }

    const isMatch = await bcrypt.compare(password, admin.password);

    if (!isMatch) {
      return res.json({
        success: false,
        message: "Invalid credentials",
      });
    }

    const token = jwt.sign(
      { id: admin._id },
      process.env.JWT_SECRET
    );

    res.json({
      success: true,
      token,
    });

  } catch (error) {
    console.log(error);
    res.json({
      success: false,
      message: error.message,
    });
  }
};

//API to get all doctors list for admin panel

const allDoctors = async(req,res) =>{
    try{
        const doctors = await doctorModel.find({}).select('-password')
        res.json({success:true , doctors})

    }catch(error){
        console.log(error);
        res.json({success:false , message:error.message})
        

    }

}
const appointmentsAdmin = async(req,res)=>{
    try{
        const appointments = await appointmentModel.find({})
        res.json({success:true,appointments})

    }catch(error){
             console.log(error);
        res.json({success:false , message:error.message})

    }

}

const appointmentCancel = async(req,res)=>{
    try{

        const {appointmentId} = req.body

        const appointmentData = await appointmentModel.findById(appointmentId)

        await appointmentModel.findByIdAndUpdate(appointmentId, {cancelled:true})

        const {docId , slotDate , slotTime} = appointmentData

        const doctorData = await doctorModel.findById(docId)
        let slots_booked = doctorData.slots_booked

        slots_booked[slotDate] = slots_booked[slotDate].filter(e=> e != slotTime)

        await doctorModel.findByIdAndUpdate(docId , {slots_booked})

        res.json({success:true , message:'Appointment Cancelled'})

    }catch(error){

         console.log(error)
        res.json({success:false , message:error.message} )



    }
}

const adminDashboard = async(req,res) =>{
    try{
        const doctors = await doctorModel.find({})
        const users = await userModel.find({})
        const appointments = await appointmentModel.find({})


        const dashData = {
            doctors: doctors.length,
            appointments:appointments.length,
            patients:users.length,
            latestAppointments: appointments.reverse().slice(0,5)

        } 
        res.json({success:true,dashData})

    }catch(error){

         console.log(error)
        res.json({success:false , message:error.message} )

    }

}

const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    const admin = await adminModel.findOne({ email });

    if (!admin) {
      return res.json({
        success: false,
        message: "Admin not found",
      });
    }
const resetToken = crypto.randomBytes(32).toString("hex");

const hashedToken = crypto
  .createHash("sha256")
  .update(resetToken)
  .digest("hex");

admin.resetPasswordToken = hashedToken;
admin.resetPasswordExpire = Date.now() + 15 * 60 * 1000;

    await admin.save();

    const resetUrl = `${process.env.CLIENT_URL_ADMIN}/admin-reset-password/${resetToken}`;

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: admin.email,
      subject: "Admin Password Reset",
      html: `
        <h2>Admin Password Reset</h2>
        <p>Click the link below to reset your password.</p>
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

const hashedToken = crypto
  .createHash("sha256")
  .update(token)
  .digest("hex");

const admin = await adminModel.findOne({
  resetPasswordToken: hashedToken,
  resetPasswordExpire: { $gt: Date.now() },
});

    if (!admin) {
      return res.json({
        success: false,
        message: "Invalid or expired link",
      });
    }

    const salt = await bcrypt.genSalt(10);
    admin.password = await bcrypt.hash(password, salt);

    admin.resetPasswordToken = "";
    admin.resetPasswordExpire = undefined;

    await admin.save();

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





export {addDoctor , loginAdmin , allDoctors , appointmentsAdmin , appointmentCancel , adminDashboard ,
    resetPassword , forgotPassword
} 