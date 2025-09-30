import { useState, Suspense, useEffect } from "react";
import "./App.css";
import { Canvas, useThree } from "@react-three/fiber";
import { Environment, OrbitControls } from "@react-three/drei";
import { useSpring, a } from "@react-spring/three";
import Earth from "./components/Earth";
import MilkyWay from "./components/MilkyWay";
import TextType from "./components/typetext";

function AnimatedCamera({ zoomTrigger }) {
  const { camera } = useThree();
  const { z } = useSpring({
    from: { z: 3 },
    to: { z: zoomTrigger ? 10 : 3 },
    config: { duration: 3000 },
    immediate: !zoomTrigger,
  });

  return <a.primitive object={camera} position-z={z} />;
}

function RotatingEarth({ rotate }) {
  const [rotation, setRotation] = useState(0);

  useEffect(() => {
    if (!rotate) return;

    let frameId;
    const animate = () => {
      setRotation(prev => prev + 0.01);
      frameId = requestAnimationFrame(animate);
    };
    animate();

    return () => cancelAnimationFrame(frameId);
  }, [rotate]);

  return (
    <group rotation={[0, rotation, 0]}>
      <Earth />
    </group>
  );
}

function App() {
  const [zoomTrigger, setZoomTrigger] = useState(false);
  const [showTyping, setShowTyping] = useState(false);

  return (
    <div style={{ position: "relative", width: "100vw", height: "100vh" }}>
      <Canvas
        onClick={() => {
          setZoomTrigger(true);
          setTimeout(() => setShowTyping(true), 3000);
        }}
      >
        <AnimatedCamera zoomTrigger={zoomTrigger} />
        <ambientLight intensity={0.5} />
        <OrbitControls />
        <Suspense fallback={null}>
          <MilkyWay />
          <RotatingEarth rotate={zoomTrigger} />
        </Suspense>
        <Environment preset="sunset" />
      </Canvas>

      {showTyping && (
        <>
          {/* Import Google Font */}
          <link
            href="https://fonts.googleapis.com/css2?family=Poppins:wght@600&display=swap"
            rel="stylesheet"
          />
          <div
            style={{
              position: "absolute",
              top: "50px",
              width: "100%",
              textAlign: "center",
              color: "white",
              fontSize: "28px",
              fontFamily: "'Poppins', sans-serif",
              fontWeight: 600,
              zIndex: 10,
              pointerEvents: "none",
              textShadow: "0 0 5px rgba(255,255,255,0.7)",
            }}
          >
            <TextType
              text={["THIS IS PRACHI'S EARTH"]}
              typingSpeed={75}
              pauseDuration={1500}
              showCursor={true}
              cursorCharacter="|"
            />
          </div>
        </>
      )}
    </div>
  );
}

export default App;
