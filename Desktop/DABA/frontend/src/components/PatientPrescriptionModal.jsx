import React, { useContext } from "react";
import { AppContext } from "../context/AppContext";

const PatientPrescriptionModal = ({ appointment, onClose }) => {
    const {slotDateFormat} = useContext(AppContext)


  if (!appointment) return null;

  const prescription = appointment.prescription;

  return (
    <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50">

      <div className="bg-white rounded-lg w-[700px] max-h-[90vh] overflow-y-auto p-6">

        {/* Header */}
        <div className="flex justify-between items-center mb-5">
          <h2 className="text-2xl font-semibold">
            Prescription
          </h2>

          <button
            onClick={onClose}
            className="text-2xl font-bold"
          >
            ×
          </button>
        </div>

        {/* Patient Details */}
        <div className="space-y-1 mb-6">
          <p><span className="font-semibold">Patient:</span> {appointment.userData.name}</p>
          <p><span className="font-semibold">Doctor:</span> {appointment.docData.name}</p>
          <p><span className="font-semibold">Date:</span> {slotDateFormat(appointment.slotDate)}</p>
          <p><span className="font-semibold">Time:</span> {appointment.slotTime}</p>
        </div>

        {/* Diagnosis */}
        <div className="mb-6">
          <h3 className="font-semibold text-lg mb-2">
            Diagnosis
          </h3>

          <p className="border rounded p-3 bg-gray-50">
            {prescription?.diagnosis}
          </p>
        </div>

        {/* Medicines */}
        <div className="mb-6">
          <h3 className="font-semibold text-lg mb-2">
            Medicines
          </h3>

          <table className="w-full border">
            <thead className="bg-gray-100">
              <tr>
                <th className="border p-2">Medicine</th>
                <th className="border p-2">Dosage</th>
                <th className="border p-2">Frequency</th>
                <th className="border p-2">Duration</th>
              </tr>
            </thead>

            <tbody>
              {prescription?.medicines.map((med, index) => (
                <tr key={index}>
                  <td className="border p-2">{med.medicine}</td>
                  <td className="border p-2">{med.dosage}</td>
                  <td className="border p-2">{med.frequency}</td>
                  <td className="border p-2">{med.duration}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Advice */}
        <div className="mb-6">
          <h3 className="font-semibold text-lg mb-2">
            Advice
          </h3>

          <p className="border rounded p-3 bg-gray-50">
            {prescription?.advice}
          </p>
        </div>

        {/* Next Visit */}
        <div className="mb-6">
          <h3 className="font-semibold text-lg mb-2">
            Next Visit
          </h3>

          <p className="border rounded p-3 bg-gray-50">
            {prescription?.nextVisit || "Not Required"}
          </p>
        </div>

        {/* Footer */}
        <div className="flex justify-end">
          <button
            onClick={onClose}
            className="bg-primary text-white px-5 py-2 rounded"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};

export default PatientPrescriptionModal;