import React, { useEffect, useState } from "react";
import Navbar from "./nav";
import Hero from "./Hero";
import Services from "./Services";
import FullScreenLoader from "./FullScreenLoader";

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
