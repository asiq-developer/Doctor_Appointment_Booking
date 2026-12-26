import React, { useState, useContext } from "react";
import { FaStar } from "react-icons/fa";
import axios from "axios";
import { toast } from "react-toastify";
import { AppContext } from "../context/AppContext";

const RatingModal = ({ appointment, onClose, getUserAppointments}) => {

const { backendUrl, token } = useContext(AppContext);

  const [stars, setStars] = useState(0);
  const [review, setReview] = useState("");

const handleSubmit = async () => {

    if (stars === 0) {
        return toast.error("Please select a rating");
    }

    try {

        const { data } = await axios.post(
            backendUrl + "/api/user/add-rating",
            {
                appointmentId: appointment._id,
                stars,
                review
            },
            {
                headers: { token }
            }
        );

        if (data.success) {

            toast.success(data.message);

            getUserAppointments();

            onClose();

        } else {
            toast.error(data.message);
        }

    } catch (error) {

        console.log(error);

        toast.error(error.message);

    }

};

  return (
    <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50">

      <div className="bg-white rounded-lg w-[450px] p-6">

        <h2 className="text-2xl font-semibold text-center mb-6">
          Rate Doctor
        </h2>

        <p className="text-center text-gray-600 mb-4">
          How was your experience with
          <br />
          <span className="font-semibold">
            Dr. {appointment.docData.name}
          </span>
        </p>

        <div className="flex justify-center gap-2 mb-6">
          {[1,2,3,4,5].map((item)=>(
            <FaStar
              key={item}
              size={35}
              onClick={()=>setStars(item)}
              className={`cursor-pointer transition ${
                stars >= item
                  ? "text-yellow-400"
                  : "text-gray-300"
              }`}
            />
          ))}
        </div>

        <textarea
          placeholder="Write your review..."
          rows={4}
          value={review}
          onChange={(e)=>setReview(e.target.value)}
          className="w-full border rounded-lg p-3 resize-none"
        />

        <div className="flex justify-end gap-3 mt-6">

          <button
            onClick={onClose}
            className="border px-5 py-2 rounded-lg"
          >
            Cancel
          </button>

          <button
            onClick={handleSubmit}
            className="bg-primary text-white px-5 py-2 rounded-lg"
          >
            Submit Rating
          </button>

        </div>

      </div>

    </div>
  );
};

export default RatingModal;