/*import React from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Environment } from "@react-three/drei";

export default function App() {
  return (
    <div style={{ width: "100vw", height: "100vh" }}>
      <Canvas camera={{ position: [12, -2, 5], fov: 50 }}>
        <ambientLight intensity={0.6} />
        <OrbitControls enableZoom={false} />
        <Astronaut position={[0, -1.5, 0]} scale={1.2} />
        <Environment preset="sunset" />
      </Canvas>
    </div>
  );
}

import React from "react";
import EarthPage from "./components/EarthPage";
import ExploreButton from "./components/ExploreButton";

export default function App() {
  return (
    <div style={{ widath: "100vw", height: "100vh" }}>
      <ExploreButton />
    </div>
  );
}*/
import React from "react";
import EarthPage from "./components/EarthPage";


export default function App() {
  return (
    <div style={{ widath: "100vw", height: "100vh" }}>
      <EarthPage />
    </div>
 
  );
}