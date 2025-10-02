import { useState, useRef, Suspense, useEffect, useMemo } from "react";
import { Canvas, useThree, useFrame } from "@react-three/fiber";
import { Environment, OrbitControls } from "@react-three/drei";
import { EffectComposer, Vignette, Bloom } from "@react-three/postprocessing";
import * as THREE from 'three';

import Earth from "./Earth"; 
import MilkyWay from "./MilkyWay"; 
import TextType from "./typetext"; 

// --- CONFIGURATION CONSTANTS (Slower & Cinematic) ---
const ZOOM_DURATION = 9000;      // Total time for initial approach (9.0s)
const FINAL_TEXT_DELAY = 1500;   
const FLYBY_DURATION = 7000;     // Increased to 7.0s for a smoother exit
const ALIGN_DURATION = 2500;     // Increased to 2.5s for a more deliberate final zoom
const FADE_OUT_DURATION = 500; // REDUCED: 0.5 seconds for the fade-out
const TYPING_START = 1500;

export default function EarthPage({ onComplete }) {
  // stage now includes the 'fading-out' state for the transition.
  const [stage, setStage] = useState("initial"); // initial | animating | final-zoom | flyby-exit | final-zoom-align | fading-out | video
  const [showTyping, setShowTyping] = useState(false);
  const [showFinalText, setShowFinalText] = useState(false);
  const [showVideo, setShowVideo] = useState(false); 
  
  const startTime = useRef(null);
  const flybyStartTime = useRef(null);
  const alignStartTime = useRef(null); 
  
  const globalRef = useRef();
  const canvasRef = useRef(); 

  // 1. CINEMATIC CAMERA ANIMATION WITH ALIGNMENT LOGIC
  function AnimatedCamera({ stage }) {
    const { camera } = useThree();
    const initialPos = useMemo(() => new THREE.Vector3(15, 5, 30), []); 
    const targetPos2 = useMemo(() => new THREE.Vector3(-0.5, -0.5, 1.8), []); 
    
    // Final position for the close-up and align on the right
    const finalAlignPos = useMemo(() => new THREE.Vector3(0.5, -0.2, 1.2), []); 

    useEffect(() => {
        camera.position.copy(initialPos);
    }, [camera, initialPos]);

    useFrame(({ clock }) => {
      let lookAtTarget = new THREE.Vector3(0, 0, 0); 
      
      // Only run camera logic if the stage is still 3D-related
      if (stage === "fading-out" || stage === "video") return;

      // Continuous Wobble & Roll (Cinematic Jitter)
      const time = clock.getElapsedTime();
      const wobbleX = Math.sin(time * 0.5) * 0.005; 
      const wobbleY = Math.cos(time * 0.6) * 0.005;
      const rollZ = Math.sin(time * 0.2) * 0.01; 
      camera.rotation.z = rollZ; 

      if (stage === "animating" || stage === "final-zoom") {
        if (startTime.current === null) {
          startTime.current = clock.getElapsedTime() * 1000;
        }
        
        const elapsed = clock.getElapsedTime() * 1000 - startTime.current;
        let progress = Math.min(1, elapsed / ZOOM_DURATION);
        
        const easedProgress = progress < 0.5 
          ? 2 * progress * progress * progress 
          : 1 - Math.pow(-2 * progress + 2, 3) / 2; 

        let lerpPos;
        let lerpFactor;

        if (progress < 0.95) {
            lerpPos = new THREE.Vector3().lerpVectors(initialPos, targetPos2, easedProgress);
            
            lerpPos.x += Math.sin(progress * Math.PI) * 2; 
            lerpPos.y += Math.cos(progress * Math.PI / 2) * 1; 

            lerpFactor = 0.04; 
            
        } else {
            lerpPos = targetPos2;
            lerpFactor = 0.008; 
            if (elapsed > ZOOM_DURATION) {
                setStage("flyby-exit"); 
                setShowFinalText(false); 
            }
        }
        
        // Apply positional wobble to the camera position
        camera.position.x = THREE.MathUtils.lerp(camera.position.x, lerpPos.x + wobbleX, lerpFactor);
        camera.position.y = THREE.MathUtils.lerp(camera.position.y, lerpPos.y + wobbleY, lerpFactor);
        camera.position.z = THREE.MathUtils.lerp(camera.position.z, lerpPos.z, lerpFactor);

      } else if (stage === "flyby-exit") { // PHASE 1: Earth flies off right
          
          if (flybyStartTime.current === null) flybyStartTime.current = clock.getElapsedTime() * 1000;

          const elapsedFlyby = clock.getElapsedTime() * 1000 - flybyStartTime.current;
          const flybyProgress = Math.min(1, elapsedFlyby / FLYBY_DURATION);
          
          const easeOutProgress = 1 - Math.pow(1 - flybyProgress, 3);
          
          const exitTargetZ = targetPos2.z + 5;
          const exitTargetY = targetPos2.y + 2;
          
          camera.position.z = THREE.MathUtils.lerp(targetPos2.z, exitTargetZ, easeOutProgress);
          camera.position.y = THREE.MathUtils.lerp(targetPos2.y, exitTargetY, easeOutProgress);
          
          const maxRotation = Math.PI / 4; 
          globalRef.current.rotation.y = THREE.MathUtils.lerp(0, -maxRotation, easeOutProgress);
          
          lookAtTarget.x = THREE.MathUtils.lerp(0, -1, easeOutProgress);

          if (flybyProgress === 1) {
              setStage("final-zoom-align"); 
          }
      } else if (stage === "final-zoom-align") { // PHASE 2: Fast zoom-in and align right
            
            if (alignStartTime.current === null) alignStartTime.current = clock.getElapsedTime() * 1000;
            
            const elapsedAlign = clock.getElapsedTime() * 1000 - alignStartTime.current;
            const alignProgress = Math.min(1, elapsedAlign / ALIGN_DURATION);
            
            // Adjusted ease-in for a slightly slower snap
            const easeInSharp = alignProgress * alignProgress * alignProgress; 

            // Camera moves to its final aligned position
            camera.position.x = THREE.MathUtils.lerp(camera.position.x, finalAlignPos.x, easeInSharp);
            camera.position.y = THREE.MathUtils.lerp(camera.position.y, finalAlignPos.y, easeInSharp);
            camera.position.z = THREE.MathUtils.lerp(camera.position.z, finalAlignPos.z, easeInSharp);

            // Shift the global group (Earth) to the left to position it on the screen's right side
            const finalGlobalShift = -0.5; 
            globalRef.current.position.x = THREE.MathUtils.lerp(globalRef.current.position.x, finalGlobalShift, easeInSharp);
            
            // Global rotation snaps back to look straight
            globalRef.current.rotation.y = THREE.MathUtils.lerp(globalRef.current.rotation.y, 0, easeInSharp);
            
            // LookAt point is shifted right to keep the aligned Earth centered in view
            lookAtTarget.x = THREE.MathUtils.lerp(lookAtTarget.x, 0.5, easeInSharp);

            if (alignProgress === 1) {
                setShowFinalText(true); 
                
                const finalHoldDuration = 1000; // Hold for 1 second after alignment is complete
                const totalElapsed = clock.getElapsedTime() * 1000 - alignStartTime.current;
                if (totalElapsed >= ALIGN_DURATION + finalHoldDuration) {
                  setStage("fading-out"); // TRANSITION TO FADE-OUT STAGE
                  setShowFinalText(false); // Hide the text immediately on fade initiation
                }
            }
      }
      
      camera.lookAt(lookAtTarget); 
    });

    return null;
  }

  // 2. EARTH ROTATION & GLOBAL SCENE GROUP
  function RotatingEarth({ stage }) {
    const earthRef = useRef();
    const initialRotationSpeed = 0.004; 

    useFrame(() => {
      if (!earthRef.current) return;
      
      if (stage !== "initial" && stage !== "video" && stage !== "fading-out") { // Prevent rotation during initial and final stages
        earthRef.current.rotation.y += initialRotationSpeed;
      }
      
      if (stage === "flyby-exit") {
          earthRef.current.rotation.y += 0.03; 
          earthRef.current.rotation.x += 0.005;
      }
    });

    return (
      <group ref={earthRef} position={[0, 0, 0]} scale={[1, 1, 1]}>
        <Earth />
        {/* ATMOSPHERIC GLOW */}
        <pointLight 
            position={[0, 0, 0]} 
            intensity={10} 
            color="#5882FA" 
            distance={2.5}
            decay={1}
        />
      </group>
    );
  }

  // 3. TIMELINE MANAGEMENT & TRANSITION LOGIC
  useEffect(() => {
    if (stage === "animating") {
      const typingTimeout = setTimeout(() => setShowTyping(true), TYPING_START);
      const zoomCloserTimeout = setTimeout(() => {
        setShowTyping(false);
        setStage("final-zoom"); 
      }, ZOOM_DURATION * 0.9); 
      return () => {
        clearTimeout(typingTimeout);
        clearTimeout(zoomCloserTimeout);
      };
    } else if (stage === "final-zoom") {
        const finalTextTimeout = setTimeout(() => setShowFinalText(true), FINAL_TEXT_DELAY);
        return () => clearTimeout(finalTextTimeout);
    } else if (stage === "fading-out") {
        // After the fade duration, switch to the video stage
        const fadeTimeout = setTimeout(() => {
          setStage("video"); 
          setShowVideo(true);
        }, FADE_OUT_DURATION);
        return () => clearTimeout(fadeTimeout);
    }
  }, [stage]);
  
  // Function to handle video end and call onComplete
  const handleVideoEnd = () => {
    // Optionally call onComplete to transition the parent component
    if (onComplete) {
      onComplete();
    }
  };

  // Determine the opacity for the main 3D content and text overlays
  const contentOpacity = stage === "fading-out" ? 0 : 1;


  return (
    <div 
      style={{ 
        width: "100vw", 
        height: "100vh", 
        position: "relative",
        // Setting the outer container's background to black prevents the white flash
        backgroundColor: "#000000" 
      }}
    >
      
      {/* WRAPPER FOR FADE-OUT TRANSITION */}
      <div style={{ 
        opacity: contentOpacity, 
        transition: `opacity ${FADE_OUT_DURATION}ms ease-in-out`,
        width: "100%", 
        height: "100%",
        position: "absolute",
        pointerEvents: stage === "initial" || stage === "animating" ? 'auto' : 'none', 
        zIndex: 10,
      }}>

        {/* The Canvas only renders if we are NOT in the final video stage or fading stage */}
        {(stage !== "video" && stage !== "fading-out") && (
          <Canvas 
            ref={canvasRef}
            onClick={() => stage === "initial" && setStage("animating")}
            camera={{ position: [15, 5, 30], fov: 50 }}
          >
            <color attach="background" args={['#01010A']} /> 
            
            <AnimatedCamera stage={stage} />
            
            {/* GLOBAL GROUP: Holds everything that needs to rotate/shift */}
            <group ref={globalRef}> 
                
                {/* Dynamic Lighting: Sun simulation */}
                <ambientLight intensity={0.05} /> 
                <directionalLight 
                    position={[20, 10, 15]} 
                    intensity={2.5} 
                    color="#FFFFFF" 
                    castShadow 
                />
                
                <OrbitControls enableZoom={false} enableRotate={false} />
                
                <Suspense fallback={null}>
                  <MilkyWay />
                  <RotatingEarth stage={stage} />
                </Suspense>

            </group>

            {/* POST PROCESSING FOR CINEMATIC LOOK */}
            <EffectComposer disableNormalPass>
                <Bloom 
                    luminanceThreshold={0.5} 
                    luminanceSmoothing={0.05} 
                    intensity={1.2} 
                />
                <Vignette 
                    offset={0.3} 
                    darkness={0.8} 
                />
            </EffectComposer>
          </Canvas>
        )}


        {/* TEXT OVERLAYS (Only show if not in video or fading stage) */}
        {(stage !== "video" && stage !== "fading-out") && (
          <>
            {/* Typing Text during animation */}
            {showTyping && stage === "animating" && (
              <>
                <link
                  href="https://fonts.googleapis.com/css2?family=Orbitron:wght@600&display=swap"
                  rel="stylesheet"
                />
                <div
                  style={{
                    position: "absolute",
                    top: "10%",
                    left: "50%",
                    transform: "translateX(-50%)",
                    fontFamily: "'Orbitron', sans-serif", 
                    color: "#00FFFF", 
                    fontSize: "32px",
                    fontWeight: 600,
                    zIndex: 10,
                    pointerEvents: "none",
                    textShadow: "0 0 15px rgba(0, 255, 255, 0.8)", 
                    padding: "5px 15px",
                    border: "1px solid #00FFFF", 
                    backgroundColor: "rgba(0, 20, 20, 0.1)", 
                  }}
                >
                  <TextType
                    text={["ORBITAL INGRESS COMMENCING..."]} 
                    typingSpeed={40} 
                    pauseDuration={1000}
                    showCursor
                    cursorCharacter="█" 
                  />
                </div>
              </>
            )}

            {/* Final Zoom Text (Shows during the close-up pause) */}
            {showFinalText && (stage === "final-zoom" || stage === "flyby-exit" || stage === "final-zoom-align") && (
              <div
                style={{
                  position: "absolute",
                  bottom: "8%",
                  left: "50%",
                  transform: "translateX(-50%)",
                  width: "80%",
                  maxWidth: "700px",
                  textAlign: "left",
                  
                  fontFamily: "'Poppins', sans-serif",
                  color: "#FFFFFF", 
                  fontSize: "18px",
                  lineHeight: "1.6",
                  fontWeight: 300,

                  // Container Styling
                  zIndex: 10,
                  background: "rgba(10, 20, 40, 0.7)", 
                  borderLeft: "5px solid #00FF00", 
                  borderTop: "1px solid rgba(255, 255, 255, 0.2)",
                  padding: "20px 30px",
                  borderRadius: "0 8px 8px 0", 
                  boxShadow: "0 0 10px rgba(0, 255, 0, 0.2)", 
                  opacity: stage === "flyby-exit" ? 0 : 1, 
                  transition: 'opacity 0.5s',
                }}
              >
                <p style={{ margin: 0, padding: 0 }}>
                  <strong style={{ color: "#00FF00" }}></strong> <br />
                  **TARGET ACQUIRED: Terra Nova (Earth).** Magnetic Field integrity nominal. Atmosphere stabilized.
                  <br /><br />
                  Mission parameters dictate immediate departure. Magnetic shields engaged. The ship must reach warp velocity before solar radiation impact.
                  <br />
                  <strong style={{ color: "#FF9900" }}>INITIATE HYPERDRIVE SEQUENCE. Prepare for jump.</strong>
                </p>
              </div>
            )}
          </>
        )}
      </div>


      {/* 💥 FULL-SCREEN VIDEO CONTAINER 💥 */}
      {showVideo && (
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            zIndex: 20, // Ensure it's above the fading 3D content
            backgroundColor: "black", 
          }}
        >
          <video
            src="/videos/satellite.mp4" // *** REMEMBER TO CHANGE THIS TO YOUR VIDEO PATH ***
            autoPlay
            playsInline
            muted={true} 
            onEnded={handleVideoEnd} // Trigger the next step when the video finishes
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover", // Ensures the video covers the entire screen
            }}
          >
            Your browser does not support the video tag.
          </video>
        </div>
      )}
    </div>
  );
}
