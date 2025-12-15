import React, { useEffect, useState } from "react";
import Navbar from "./nav";
import Hero from "./Hero";
import Services from "./Services";
import FullScreenLoader from "./FullScreenLoader";
import API_BASE_URL from '../config/api';

function Landing() {
  const [showSplash, setShowSplash] = useState(false);

  useEffect(() => {
    const alreadyShown = sessionStorage.getItem("ks_splash_shown");
    if (!alreadyShown) {
      setShowSplash(true);
      const t = setTimeout(() => {
        setShowSplash(false);
        sessionStorage.setItem("ks_splash_shown", "1");
      }, 2500); // ~2.5s
      return () => clearTimeout(t);
    }
  }, []);

  // ✅ NEW: Wake up backend when landing page loads
  useEffect(() => {
    const wakeUpBackend = async () => {
      try {
        console.log('🔥 Waking up backend...');
        const startTime = Date.now();

        // Send lightweight ping request (fetch only 1 product)
        const response = await fetch(`${API_BASE_URL}/api/products?page=0&size=1`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json'
          }
        });

        const endTime = Date.now();
        const duration = ((endTime - startTime) / 1000).toFixed(2);

        if (response.ok) {
          console.log(`✅ Backend is awake! (${duration}s)`);
        } else {
          console.log(`⚠️ Backend responded but with error: ${response.status}`);
        }
      } catch (error) {
        console.log('⚠️ Backend wake-up call failed (might be sleeping):', error.message);
        // This is expected if backend is sleeping - it will wake up anyway
      }
    };

    // Start wake-up call immediately when component mounts
    wakeUpBackend();
  }, []);

  return (
    <>
      <Navbar />
      {showSplash && <FullScreenLoader />}
      <Hero />
      <Services />
    </>
  );
}

export default Landing;
