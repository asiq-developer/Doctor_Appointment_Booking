import React, { useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { useContext } from "react";
import { DoctorContext } from "../context/DoctorContext";
import { AppContext } from '../../src/context/AppContext'
import { useEffect } from "react";


const PrescriptionModal = ({ appointment, onClose }) => {

  const { backendurl, dToken, getAppointments, } = useContext(DoctorContext);
  const { slotDateFormat } = useContext(AppContext)

  const [diagnosis, setDiagnosis] = useState("");
  const [advice, setAdvice] = useState("");
  const [nextVisit, setNextVisit] = useState("");

  const [medicines, setMedicines] = useState([
    {
      medicine: "",
      dosage: "",
      frequency: "",
      duration: ""
    }
  ]);

  const handleMedicineChange = (index, field, value) => {
    const updated = [...medicines];
    updated[index][field] = value;
    setMedicines(updated);
  };

  const addMedicine = () => {
    setMedicines([
      ...medicines,
      {
        medicine: "",
        dosage: "",
        frequency: "",
        duration: ""
      }
    ]);
  };

  const removeMedicine = (index) => {
    setMedicines(medicines.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    try {
      console.log(backendurl + "/api/doctor/add-prescription");

      const { data } = await axios.post(
        backendurl + "/api/doctor/add-prescription",
        {
          appointmentId: appointment._id,
          diagnosis,
          medicines,
          advice,
          nextVisit
        },
        {
          headers: {
            dtoken: dToken
          }
        }
      );

      if (data.success) {
        toast.success(data.message);
        getAppointments();
        onClose();
      } else {
        toast.error(data.message);
      }

    } catch (error) {
      console.log(error);
      toast.error(error.message);
    }
  };

  useEffect(() => {
    if (appointment?.prescription?.prescribedAt) {

      setDiagnosis(appointment.prescription.diagnosis || "");
      setAdvice(appointment.prescription.advice || "");
      setNextVisit(appointment.prescription.nextVisit || "");

      setMedicines(
        appointment.prescription.medicines?.length
          ? appointment.prescription.medicines
          : [
            {
              medicine: "",
              dosage: "",
              frequency: "",
              duration: ""
            }
          ]
      );
    }
  }, [appointment]);

  return (
    <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50">

      <div className="bg-white rounded-lg w-[700px] max-h-[90vh] overflow-y-auto p-6">

        <div className="flex justify-between items-center mb-5">
          <h2 className="text-xl font-semibold">
            Write Prescription
          </h2>

          <button
            onClick={onClose}
            className="text-2xl"
          >
            ×
          </button>
        </div>

        <div className="mb-5">
          <p><b>Patient:</b> {appointment?.userData?.name}</p>
          <p><b>Date:</b> {slotDateFormat(appointment.slotDate)}</p>
          <p><b>Time:</b> {appointment?.slotTime}</p>
        </div>

        <div className="mb-5">
          <label className="font-medium">
            Diagnosis
          </label>

          <textarea
            value={diagnosis}
            onChange={(e) => setDiagnosis(e.target.value)}
            className="border rounded w-full p-2 mt-1"
            rows={3}
          />
        </div>

        <h3 className="font-semibold mb-2">
          Medicines
        </h3>

        {medicines.map((med, index) => (

          <div
            key={index}
            className="grid grid-cols-5 gap-2 mb-3"
          >

            <input
              placeholder="Medicine"
              value={med.medicine}
              onChange={(e) =>
                handleMedicineChange(index, "medicine", e.target.value)
              }
              className="border p-2 rounded"
            />

            <input
              placeholder="Dosage"
              value={med.dosage}
              onChange={(e) =>
                handleMedicineChange(index, "dosage", e.target.value)
              }
              className="border p-2 rounded"
            />

            <input
              placeholder="Frequency"
              value={med.frequency}
              onChange={(e) =>
                handleMedicineChange(index, "frequency", e.target.value)
              }
              className="border p-2 rounded"
            />

            <input
              placeholder="Duration"
              value={med.duration}
              onChange={(e) =>
                handleMedicineChange(index, "duration", e.target.value)
              }
              className="border p-2 rounded"
            />

            <button
              onClick={() => removeMedicine(index)}
              className="bg-red-500 text-white rounded"
            >
              Remove
            </button>

          </div>

        ))}

        <button
          onClick={addMedicine}
          className="bg-blue-500 text-white px-4 py-2 rounded mb-5"
        >
          + Add Medicine
        </button>

        <div className="mb-5">
          <label className="font-medium">
            Advice
          </label>

          <textarea
            value={advice}
            onChange={(e) => setAdvice(e.target.value)}
            className="border rounded w-full p-2 mt-1"
            rows={3}
          />
        </div>

        <div className="mb-5">
          <label className="font-medium">
            Next Visit
          </label>

          <input
            type="date"
            value={nextVisit}
            onChange={(e) => setNextVisit(e.target.value)}
            className="border rounded w-full p-2 mt-1"
          />
        </div>

        <div className="flex justify-end gap-3">

          <button
            onClick={onClose}
            className="border px-5 py-2 rounded"
          >
            Cancel
          </button>

          <button
            onClick={handleSave}
            className="bg-primary text-white px-5 py-2 rounded"
          >
            {appointment?.prescription?.prescribedAt
              ? "Update Prescription"
              : "Save Prescription"}
          </button>

        </div>

      </div>

    </div>
  );
};

export default PrescriptionModal;