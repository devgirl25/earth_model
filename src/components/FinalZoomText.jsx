// FinalZoomText.jsx
import React from "react";

export default function FinalZoomText() {
  return (
    <div
      style={{
        position: "absolute",
        top: "15%",
        left: "50%",
        transform: "translateX(-50%)",
        width: "70%",
        textAlign: "center",
        color: "white",
        fontSize: "20px",
        lineHeight: "1.6",
        fontFamily: "'Poppins', sans-serif",
        fontWeight: 400,
        zIndex: 10,
        textShadow: "0 0 8px rgba(0,0,0,0.8)",
        background: "rgba(0,0,0,0.4)",
        padding: "15px 20px",
        borderRadius: "12px",
      }}
    >
    That’s Earth, glowing with its thin blue atmosphere.
      It may look small from here, but it has strong defenses against the Sun’s storms.
      <br />
      <br />
      Earth’s magnetic field acts like a shield, guiding much of the Sun’s energy safely away.
      Without it, space weather could hit us much harder.
    </div>
  );
}
