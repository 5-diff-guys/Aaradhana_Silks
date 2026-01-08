import React from "react";
import "../styles/loader.css";

function FullScreenLoader() {
  return (
    <div className="ks-loader-overlay" role="status" aria-live="polite" aria-label="Loading">
      <div className="ks-spinner">
        <span className="ring ring-a" />
        <span className="ring ring-b" />
        <span className="ring ring-c" />
        <span className="ring ring-d" />
      </div>
    </div>
  );
}

export default FullScreenLoader;
