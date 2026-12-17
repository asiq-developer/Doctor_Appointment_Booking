import React from 'react'
import { assets } from '../assets/assets'

const About = () => {
  return (
    <div>
      <div className='text-center text-2xl pt-10 text-gray-500'>
        <p>ABOUT <span className='text-gray-700 font-medium'>US</span></p>
      </div>
      <div className='my-10 flex flex-col md:flex-row gap-12'>
        <img className='w-full md:max-w-[360px]' src={assets.about_image} alt='' />
        <div className='flex flex-col justify-center gap-6 md:w-2/4 text-sm text-gray-600 '>
        <p>Lorem ipsum dolor sit, amet consectetur adipisicing elit. Vel quasi</p>
        <p>Lorem ipsum dolor, sit amet consectetur adipisicing elit. Placeat reiciendis ipsum tempore odit vitae exercitationem excepturi sapiente voluptatum nisi, quam molestiae? Quasi aliquid aperiam voluptates pariatur corporis voluptas aspernatur distinctio! Lorem ipsum dolor sit amet consectetur adipisicing elit. Expedita libero quis nobis o</p>
        <b>Our Vision</b>
        <p>Lorem ipsum dolor sit amet consectetur adipisicing elit. Nulla, cum soluta. Consequuntur enim asperio</p>
        </div>
      </div>
      <div className='text-xl my-4 '>
        <p>WHY <span className='text-gray-700 font-semibold'>CHOOSE US</span></p>
      </div>
      <div className='flex flex-col md:flex-row mb-20'>
        <div  className='border px-10 md:px-16 sm:py-16 flex flex-col gap-5 text-[15px] hover:text-white hover:bg-primary transition-all duration-300 text-gray-600 cursor-pointer '>
          <b>Efficiency</b>
          <p>Lorem it amet consesicing elit. Est dicta illum dolores qui itaque at veritatis cum del</p>

        </div>
        <div className='border px-10 md:px-16 sm:py-16 flex flex-col gap-5 text-[15px] hover:text-white hover:bg-primary transition-all duration-300 text-gray-600 cursor-pointer '>
            <b>Convenience</b>
          <p>Lorem ipsum dolor, sit amet consectetur adipisicing elit. Itaque neque,</p>

        </div>
        <div className='border px-10 md:px-16 sm:py-16 flex flex-col gap-5 text-[15px] hover:text-white hover:bg-primary transition-all duration-300 text-gray-600 cursor-pointer '>
            <b>Personalization</b>
          <p>Lorem ipsum dolor sit amet consectetur adipisicing elit. Praesenti</p>

        </div>
      </div>

      
    </div>
  )
}

export default About
