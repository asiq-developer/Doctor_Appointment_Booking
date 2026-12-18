import React, { useEffect, useState } from 'react'
import { assets } from '../assets/assets'
import { useNavigate } from 'react-router-dom';

const Header = () => {

  const navigate = useNavigate()

  const backgrounds = [
    assets.background1,
    assets.background2,
    assets.background3,
  ];

  const [currentBg, setCurrentBg] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentBg((prev) => (prev + 1) % backgrounds.length);
    }, 6000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div
      className="relative rounded-lg overflow-hidden duration-1000 ease-in-out lg:h-[600px]"
      style={{
        backgroundImage: `url(${backgrounds[currentBg]})`,
        backgroundSize: "cover",
        backgroundPosition: "top center",
        backgroundRepeat: "no-repeat",
      }}
    >
      {/* Optional dark overlay */}
      <div className="absolute inset-0 bg-black/40"></div>

      <div className="relative flex flex-col md:flex-row flex-wrap px-6 md:px-10 lg:px-20">

        <div className='md:w-1/2 flex flex-col items-start justify-center gap-4 py-10 m-auto md:py-[10vw] md:mb-[-30px]'>
          <p className='text-3xl md:text-4xl lg:text-5xl text-white font-semibold leading-tight'>
            Book Appointment <br /> With Trusted Doctors
          </p>

          <div className='flex flex-col md:flex-row items-center gap-3 text-white text-sm font-light'>
            <img className='w-28' src={assets.group_profiles} alt='' />
            <p>
              Lorem ipsum dolor sit amet consectetu iusto tempora?
              <br className='hidden sm:block' />
              ipsum dolor sit amet consectetu iusto
            </p>
          </div>

          <button
            className='flex items-center gap-2 bg-white px-8 py-3 rounded-full text-gray-600 text-sm m-auto md:m-0 hover:scale-105 transition-all duration-300'
            onClick={()=>navigate('/doctors')}
          >
            Book Appointment
            <img className='w-3' src={assets.arrow_icon} alt='' />
          </button>
        </div>

        <div className='md:w-1/2 relative'>
          {/* <img
            className='w-full md:absolute bottom-0 h-auto rounded-lg'
            src={assets.header_img}
            alt=''
          /> */}
        </div>

      </div>
    </div>
  )
}

export default Header