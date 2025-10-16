import React, { useState, useEffect, useCallback } from "react";
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { heroVideo, smallHeroVideo, frameImg } from '../utils'; // Assuming frameImg is in utils

const BookingStatus = () => {
  // State management remains the same
  const [phone, setPhone] = useState("");
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Reused from Hero.jsx: Logic to switch video source based on screen width
  const [videoSrc, setVideoSrc] = useState(window.innerWidth < 760 ? smallHeroVideo : heroVideo);

  const handleVideoSrcSet = useCallback(() => {
    setVideoSrc(window.innerWidth < 760 ? smallHeroVideo : heroVideo);
  }, []);

  useEffect(() => {
    window.addEventListener('resize', handleVideoSrcSet);
    return () => window.removeEventListener('resize', handleVideoSrcSet);
  }, [handleVideoSrcSet]);

  // Animation using GSAP, similar to your other components
  useGSAP(() => {
    gsap.to('#statusTitle', { opacity: 1, y: 0, delay: 0.5 });
    gsap.to('#statusForm', { opacity: 1, y: 0, delay: 0.8, stagger: 0.2 });
  }, []);

  // API call logic remains the same
  const handleCheck = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus(null);
    setError("");

    try {
      const res = await fetch("http://localhost/iphone_bookings/check_status.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Error checking status");

      if (data.found) {
        setStatus(data.booking);
        // Animate the status card when it appears
        gsap.fromTo('#statusCard', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 1, ease: 'power2.inOut' });
      } else {
        setError(data.message);
      }
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    // Used section structure from Highlights.jsx and Hero.jsx
    <section className="w-full common-padding nav-height bg-black relative overflow-hidden">
      
      {/* Background video from Hero.jsx for a dynamic and premium feel */}
      <div className="absolute top-0 left-0 w-full h-full z-0">
        <video className="w-full h-full object-cover" autoPlay muted loop playsInline key={videoSrc}>
          <source src={videoSrc} type="video/mp4" />
        </video>
        <div className="absolute top-0 left-0 w-full h-full bg-black/60" /> {/* Overlay for text readability */}
      </div>

      <div className="screen-max-width relative z-10">
        <div className="flex flex-col items-center">
          {/* Reused heading style from Highlights.jsx */}
          <h1 id="statusTitle" className="section-heading text-center opacity-0 translate-y-10">
            Check Your Booking Status
          </h1>
          <p className="text-gray font-semibold text-center mt-3">
            Enter the phone number you used during booking to see your details.
          </p>
        </div>

        <div className="mt-12 flex justify-center">
          <div className="w-full max-w-md">
            <form id="statusForm" onSubmit={handleCheck} className="space-y-5 opacity-0 translate-y-10">
              <input
                type="tel"
                placeholder="Enter your phone number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
                className="w-full p-4 rounded-xl bg-gray-800 border-2 border-gray-700 text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 text-lg"
              />
              {/* Reused button style from Hero.jsx */}
              <button
                type="submit"
                disabled={loading}
                className="btn w-full text-lg" // Reusing the .btn class for consistency
              >
                {loading ? "Checking..." : "Check Status"}
              </button>
            </form>

            {error && <p className="mt-6 text-red-500 text-center font-semibold text-lg">{error}</p>}

            {/* Enhanced status display card */}
            {status && (
              <div id="statusCard" className="mt-10 bg-zinc p-8 rounded-2xl space-y-4">
                <div className="flex justify-center mb-6">
                  {/* Image added as requested, using frameImg from HowItWorks.jsx as a placeholder */}
                  <img src={frameImg} alt="iPhone Frame" width={200} className="z-10" />
                </div>
                <h2 className="text-2xl font-bold text-center mb-4">Booking Confirmed!</h2>
                <div className="border-t border-gray-500 pt-4 space-y-3">
                    <p className="flex justify-between"><strong>Name:</strong> <span>{status.name}</span></p>
                    <p className="flex justify-between"><strong>Model:</strong> <span>{status.model}</span></p>
                    <p className="flex justify-between"><strong>Color:</strong> <span>{status.color}</span></p>
                    <p className="flex justify-between"><strong>Storage:</strong> <span>{status.storage}</span></p>
                    <p className="flex justify-between"><strong>Booking Date:</strong> <span>{status.booking_date}</span></p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default BookingStatus;