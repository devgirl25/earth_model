import { useState, Suspense } from "react";
import "./App.css";
import { Canvas, useThree } from "@react-three/fiber";
import { Environment, OrbitControls } from "@react-three/drei";
import { useSpring, a } from "@react-spring/three";
import Earth from "./components/Earth";
import MilkyWay from "./components/MilkyWay";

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

function App() {
  const [zoomTrigger, setZoomTrigger] = useState(false);

  return (
    <Canvas onClick={() => setZoomTrigger(true)}>
      <AnimatedCamera zoomTrigger={zoomTrigger} />

      <ambientLight intensity={0.5} />
      <OrbitControls />

      <Suspense fallback={null}>
        {/* Background */}
        <MilkyWay />
        {/* Earth in center */}
        <Earth />
      </Suspense>

      <Environment preset="sunset" />
    </Canvas>
  );
}

export default App;
