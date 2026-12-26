import mongoose from "mongoose";

const appointmentSchema = new mongoose.Schema({

    userId: { type: String, required: true },
    docId: { type: String, required: true },
    slotTime: { type: String, required: true },
    slotDate: { type: String, required: true },
    userData: { type: Object, required: true },
    docData: { type: Object, required: true },
    amount: { type: Number, required: true },
    date: { type: Number, required: true },
    cancelled: { type: Boolean, required: true, default: false },
payment: Boolean,
status: {
    type: String,
    enum: ["Pending", "Accepted", "Cancelled", "Completed"],
    default: "Pending",
},
    isCompleted: { type: Boolean, default: false },
    prescription: {
        diagnosis: {
            type: String, default: ""
        },
        medicines: [{
            medicine: { type: String },
            dosage: { type: String },
            frequency: { type: String },
            duration: { type: String }
        }
        ],

        advice: {
            type: String,
            default: ""
        },

        nextVisit: {
            type: String,
            default: ""
        },

        prescribedAt: {
            type: Date,
            default: null
        }
    },
    rating: {
    stars: {
        type: Number,
        default: 0
    },
    review: {
        type: String,
        default: ""
    },
    createdAt: {
        type: Date,
        default: null
    }
},
patientDetails: {
  name: {
    type: String,
    required: true,
  },
  age: {
    type: Number,
    required: true,
  },
  gender: {
    type: String,
    required: true,
  },
  phone: {
    type: String,
    required: true,
  },
},
status: {
    type: String,
    enum: ["Pending", "Accepted", "Cancelled", "Completed"],
    default: "Pending",
},
accepted: {
    type: Boolean,
    default: false
},
cancelReason: {
    type: String,
    default: ""
}



})

const appointmentModel = mongoose.models.appointment || mongoose.model('appointment', appointmentSchema)
export default appointmentModel