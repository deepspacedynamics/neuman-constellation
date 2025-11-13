import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

const NeumanConstellationAnimation = () => {
  const mountRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const sceneRef = useRef(null);
  const cameraRef = useRef(null);
  const rendererRef = useRef(null);
  const animationRef = useRef(null);
  const timeRef = useRef(0);

  useEffect(() => {
    if (!mountRef.current) return;

    try {
      // Scene setup
      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x000011);
      sceneRef.current = scene;

      // Camera setup
      const camera = new THREE.PerspectiveCamera(
        45,
        mountRef.current.clientWidth / mountRef.current.clientHeight,
        0.1,
        10000
      );
      camera.position.set(350, 50, 150);
      camera.lookAt(350, 0, 0);
      cameraRef.current = camera;

      // Renderer setup
      const renderer = new THREE.WebGLRenderer({ antialias: true });
      renderer.setSize(mountRef.current.clientWidth, mountRef.current.clientHeight);
      mountRef.current.appendChild(renderer.domElement);
      rendererRef.current = renderer;

      // Lighting
      const ambientLight = new THREE.AmbientLight(0x404040, 0.5);
      scene.add(ambientLight);

      const sunLight = new THREE.PointLight(0xffffff, 3, 8000);
      sunLight.position.set(0, 0, 0);
      scene.add(sunLight);

      // Create Sun at origin
      const sunGeometry = new THREE.SphereGeometry(30, 32, 32);
      const sunMaterial = new THREE.MeshBasicMaterial({ 
        color: 0xffaa00
      });
      const sun = new THREE.Mesh(sunGeometry, sunMaterial);
      scene.add(sun);

      // Sun glow
      const sunGlowGeometry = new THREE.SphereGeometry(35, 32, 32);
      const sunGlowMaterial = new THREE.MeshBasicMaterial({
        color: 0xffaa00,
        transparent: true,
        opacity: 0.3
      });
      const sunGlow = new THREE.Mesh(sunGlowGeometry, sunGlowMaterial);
      scene.add(sunGlow);

      // Orbital parameters
      const venusOrbitRadius = 250;
      const earthOrbitRadius = 350;
      const marsOrbitRadius = 520;
      const moonOrbitRadius = 25;

      // Create orbit lines
      const createOrbitLine = (radius, color) => {
        const geometry = new THREE.BufferGeometry();
        const points = [];
        for (let i = 0; i <= 128; i++) {
          const angle = (i / 128) * Math.PI * 2;
          points.push(Math.cos(angle) * radius, 0, Math.sin(angle) * radius);
        }
        geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
        const material = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.5 });
        return new THREE.Line(geometry, material);
      };

      scene.add(createOrbitLine(venusOrbitRadius, 0x664422));
      scene.add(createOrbitLine(earthOrbitRadius, 0x224466));
      scene.add(createOrbitLine(marsOrbitRadius, 0x663322));

      // Create Venus
      const venus = new THREE.Mesh(
        new THREE.SphereGeometry(6, 32, 32),
        new THREE.MeshPhongMaterial({ color: 0xffaa44, emissive: 0x442200 })
      );
      venus.position.set(venusOrbitRadius, 0, 0);
      scene.add(venus);

      // Create Earth
      const earth = new THREE.Mesh(
        new THREE.SphereGeometry(8, 32, 32),
        new THREE.MeshPhongMaterial({ color: 0x2233ff, emissive: 0x112244 })
      );
      earth.position.set(earthOrbitRadius, 0, 0);
      scene.add(earth);

      // Create Moon
      const moon = new THREE.Mesh(
        new THREE.SphereGeometry(2, 32, 32),
        new THREE.MeshPhongMaterial({ color: 0xcccccc, emissive: 0x222222 })
      );
      scene.add(moon);

      // Moon orbit line
      const moonOrbitLine = createOrbitLine(moonOrbitRadius, 0x666666);
      moonOrbitLine.position.copy(earth.position);
      scene.add(moonOrbitLine);

      // Create Mars
      const mars = new THREE.Mesh(
        new THREE.SphereGeometry(5, 32, 32),
        new THREE.MeshPhongMaterial({ color: 0xff4422, emissive: 0x331100 })
      );
      mars.position.set(marsOrbitRadius, 0, 0);
      scene.add(mars);

      // Create spacecraft
      const createSpacecraft = (color) => {
        const group = new THREE.Group();
        const body = new THREE.Mesh(
          new THREE.BoxGeometry(2, 1.5, 1.5),
          new THREE.MeshPhongMaterial({ color, emissive: color, emissiveIntensity: 0.6 })
        );
        group.add(body);

        const panel1 = new THREE.Mesh(
          new THREE.BoxGeometry(4, 0.1, 1.5),
          new THREE.MeshPhongMaterial({ color: 0x1a3a5a })
        );
        panel1.position.x = 2.5;
        group.add(panel1);

        const panel2 = panel1.clone();
        panel2.position.x = -2.5;
        group.add(panel2);

        return group;
      };

      // Create Lagrange point markers (larger glowing spheres to be visible from all angles)
      const createLagrangeMarker = (color) => {
        const geometry = new THREE.SphereGeometry(8, 16, 16);
        const material = new THREE.MeshBasicMaterial({
          color: color,
          transparent: true,
          opacity: 0.7
        });
        return new THREE.Mesh(geometry, material);
      };

      const lagrangeMarkers = {
        emL4: createLagrangeMarker(0x00ffff),
        emL5: createLagrangeMarker(0x00ffff),
        esL4: createLagrangeMarker(0x00ff88),
        esL5: createLagrangeMarker(0x00ff88),
        vL4: createLagrangeMarker(0xff00ff),
        vL5: createLagrangeMarker(0xff00ff),
        mL4: createLagrangeMarker(0xffff00),
        mL5: createLagrangeMarker(0xffff00)
      };

      Object.values(lagrangeMarkers).forEach(m => scene.add(m));

      // Create all 8 spacecraft
      const spacecraft = {
        emL4: createSpacecraft(0x00ffff),
        emL5: createSpacecraft(0x00ffff),
        esL4: createSpacecraft(0x00ff88),
        esL5: createSpacecraft(0x00ff88),
        vL4: createSpacecraft(0xff00ff),
        vL5: createSpacecraft(0xff00ff),
        mL4: createSpacecraft(0xffff00),
        mL5: createSpacecraft(0xffff00)
      };

      Object.values(spacecraft).forEach(s => scene.add(s));

      // Create labels
      const createLabel = (text, color) => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        canvas.width = 256;
        canvas.height = 64;
        ctx.fillStyle = color;
        ctx.font = 'Bold 36px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, 128, 32);
        
        const texture = new THREE.CanvasTexture(canvas);
        const sprite = new THREE.Sprite(
          new THREE.SpriteMaterial({ map: texture, transparent: true })
        );
        sprite.scale.set(25, 6, 1);
        return sprite;
      };

      const labels = {
        emL4: createLabel('EM-L4', '#00ffff'),
        emL5: createLabel('EM-L5', '#00ffff'),
        esL4: createLabel('E-L4', '#00ff88'),
        esL5: createLabel('E-L5', '#00ff88'),
        vL4: createLabel('V-L4', '#ff00ff'),
        vL5: createLabel('V-L5', '#ff00ff'),
        mL4: createLabel('M-L4', '#ffff00'),
        mL5: createLabel('M-L5', '#ffff00')
      };

      Object.values(labels).forEach(l => scene.add(l));

      // Stars
      const starsGeometry = new THREE.BufferGeometry();
      const starVertices = [];
      for (let i = 0; i < 5000; i++) {
        starVertices.push(
          (Math.random() - 0.5) * 6000,
          (Math.random() - 0.5) * 6000,
          (Math.random() - 0.5) * 6000
        );
      }
      starsGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starVertices, 3));
      const stars = new THREE.Points(starsGeometry, new THREE.PointsMaterial({ color: 0xffffff, size: 2 }));
      scene.add(stars);

      // Store objects for animation
      const objects = { earth, moon, venus, mars, moonOrbitLine, spacecraft, labels, lagrangeMarkers };

      // Animation loop
      const animate = () => {
        if (!isPlaying) return;

        const time = timeRef.current;
        timeRef.current += 0.016;
        const progress = Math.min(time / 30, 1);

        // Orbital speeds
        const earthAngle = time * 0.0012;
        const moonAngle = time * 0.003;
        const venusAngle = time * 0.0018;
        const marsAngle = time * 0.0008;

        // Update Earth
        const earthX = Math.cos(earthAngle) * earthOrbitRadius;
        const earthZ = Math.sin(earthAngle) * earthOrbitRadius;
        objects.earth.position.set(earthX, 0, earthZ);
        objects.earth.rotation.y += 0.002;

        // Update Moon and its orbit line
        const moonX = earthX + Math.cos(moonAngle) * moonOrbitRadius;
        const moonZ = earthZ + Math.sin(moonAngle) * moonOrbitRadius;
        objects.moon.position.set(moonX, 0, moonZ);
        objects.moonOrbitLine.position.set(earthX, 0, earthZ);

        // Earth-Moon L4/L5
        const emL4Angle = moonAngle + Math.PI / 3;
        const emL5Angle = moonAngle - Math.PI / 3;
        const emL4X = earthX + Math.cos(emL4Angle) * moonOrbitRadius;
        const emL4Z = earthZ + Math.sin(emL4Angle) * moonOrbitRadius;
        const emL5X = earthX + Math.cos(emL5Angle) * moonOrbitRadius;
        const emL5Z = earthZ + Math.sin(emL5Angle) * moonOrbitRadius;
        
        objects.lagrangeMarkers.emL4.position.set(emL4X, 0, emL4Z);
        objects.lagrangeMarkers.emL5.position.set(emL5X, 0, emL5Z);
        objects.spacecraft.emL4.position.set(emL4X, 0, emL4Z);
        objects.spacecraft.emL5.position.set(emL5X, 0, emL5Z);
        objects.labels.emL4.position.set(emL4X, 10, emL4Z);
        objects.labels.emL5.position.set(emL5X, 10, emL5Z);

        // Earth-Sun L4/L5
        const esL4Angle = earthAngle + Math.PI / 3;
        const esL5Angle = earthAngle - Math.PI / 3;
        const esL4X = Math.cos(esL4Angle) * earthOrbitRadius;
        const esL4Z = Math.sin(esL4Angle) * earthOrbitRadius;
        const esL5X = Math.cos(esL5Angle) * earthOrbitRadius;
        const esL5Z = Math.sin(esL5Angle) * earthOrbitRadius;
        
        objects.lagrangeMarkers.esL4.position.set(esL4X, 0, esL4Z);
        objects.lagrangeMarkers.esL5.position.set(esL5X, 0, esL5Z);
        objects.spacecraft.esL4.position.set(esL4X, 0, esL4Z);
        objects.spacecraft.esL5.position.set(esL5X, 0, esL5Z);
        objects.labels.esL4.position.set(esL4X, 10, esL4Z);
        objects.labels.esL5.position.set(esL5X, 10, esL5Z);

        // Update Venus
        const venusX = Math.cos(venusAngle) * venusOrbitRadius;
        const venusZ = Math.sin(venusAngle) * venusOrbitRadius;
        objects.venus.position.set(venusX, 0, venusZ);
        objects.venus.rotation.y += 0.003;

        // Venus L4/L5
        const vL4Angle = venusAngle + Math.PI / 3;
        const vL5Angle = venusAngle - Math.PI / 3;
        const vL4X = Math.cos(vL4Angle) * venusOrbitRadius;
        const vL4Z = Math.sin(vL4Angle) * venusOrbitRadius;
        const vL5X = Math.cos(vL5Angle) * venusOrbitRadius;
        const vL5Z = Math.sin(vL5Angle) * venusOrbitRadius;
        
        objects.lagrangeMarkers.vL4.position.set(vL4X, 0, vL4Z);
        objects.lagrangeMarkers.vL5.position.set(vL5X, 0, vL5Z);
        objects.spacecraft.vL4.position.set(vL4X, 0, vL4Z);
        objects.spacecraft.vL5.position.set(vL5X, 0, vL5Z);
        objects.labels.vL4.position.set(vL4X, 10, vL4Z);
        objects.labels.vL5.position.set(vL5X, 10, vL5Z);

        // Update Mars
        const marsX = Math.cos(marsAngle) * marsOrbitRadius;
        const marsZ = Math.sin(marsAngle) * marsOrbitRadius;
        objects.mars.position.set(marsX, 0, marsZ);
        objects.mars.rotation.y += 0.001;

        // Mars L4/L5
        const mL4Angle = marsAngle + Math.PI / 3;
        const mL5Angle = marsAngle - Math.PI / 3;
        const mL4X = Math.cos(mL4Angle) * marsOrbitRadius;
        const mL4Z = Math.sin(mL4Angle) * marsOrbitRadius;
        const mL5X = Math.cos(mL5Angle) * marsOrbitRadius;
        const mL5Z = Math.sin(mL5Angle) * marsOrbitRadius;
        
        objects.lagrangeMarkers.mL4.position.set(mL4X, 0, mL4Z);
        objects.lagrangeMarkers.mL5.position.set(mL5X, 0, mL5Z);
        objects.spacecraft.mL4.position.set(mL4X, 0, mL4Z);
        objects.spacecraft.mL5.position.set(mL5X, 0, mL5Z);
        objects.labels.mL4.position.set(mL4X, 10, mL4Z);
        objects.labels.mL5.position.set(mL5X, 10, mL5Z);

        // Rotate all spacecraft
        Object.values(objects.spacecraft).forEach(s => s.rotation.y += 0.01);

        // Camera animation
        if (progress < 0.3) {
          const p = (progress / 0.3) * (progress / 0.3) * (3 - 2 * (progress / 0.3));
          camera.position.x = THREE.MathUtils.lerp(earthX, earthX + 15, p);
          camera.position.y = THREE.MathUtils.lerp(50, 40, p);
          camera.position.z = THREE.MathUtils.lerp(earthZ + 150, earthZ + 80, p);
          camera.lookAt(earthX, 0, earthZ);
        } else if (progress < 0.6) {
          const p = ((progress - 0.3) / 0.3);
          const smooth = p * p * (3 - 2 * p);
          camera.position.x = THREE.MathUtils.lerp(earthX + 15, 200, smooth);
          camera.position.y = THREE.MathUtils.lerp(40, 300, smooth);
          camera.position.z = THREE.MathUtils.lerp(earthZ + 80, 400, smooth);
          const lookX = THREE.MathUtils.lerp(earthX, 0, smooth);
          const lookZ = THREE.MathUtils.lerp(earthZ, 0, smooth);
          camera.lookAt(lookX, 0, lookZ);
        } else {
          // Phase 3: Top-down solar system view showing all L4/L5 points (18-30s)
          const p = ((progress - 0.6) / 0.4);
          const smooth = p * p * (3 - 2 * p);
          camera.position.x = THREE.MathUtils.lerp(200, 0, smooth);
          camera.position.y = THREE.MathUtils.lerp(300, 1200, smooth);
          camera.position.z = THREE.MathUtils.lerp(400, 100, smooth);
          camera.lookAt(0, 0, 0);
        }

        renderer.render(scene, camera);
        animationRef.current = requestAnimationFrame(animate);
      };

      // Initial render
      renderer.render(scene, camera);
      setLoaded(true);

      // Start animation if playing
      if (isPlaying) {
        animate();
      }

      // Handle resize
      const handleResize = () => {
        if (!mountRef.current) return;
        camera.aspect = mountRef.current.clientWidth / mountRef.current.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(mountRef.current.clientWidth, mountRef.current.clientHeight);
      };
      window.addEventListener('resize', handleResize);

      return () => {
        window.removeEventListener('resize', handleResize);
        if (animationRef.current) cancelAnimationFrame(animationRef.current);
        if (mountRef.current && renderer.domElement) {
          mountRef.current.removeChild(renderer.domElement);
        }
        renderer.dispose();
      };
    } catch (error) {
      console.error('Animation error:', error);
    }
  }, [isPlaying]);

  const handlePlayPause = () => {
    if (!isPlaying) {
      timeRef.current = 0;
    }
    setIsPlaying(!isPlaying);
  };

  const handleReset = () => {
    setIsPlaying(false);
    timeRef.current = 0;
  };

  return (
    <div style={{ width: '100%', height: '100vh', background: '#000', position: 'relative' }}>
      <div ref={mountRef} style={{ width: '100%', height: '100%' }} />
      
      {loaded && (
        <>
          <div style={{
            position: 'absolute',
            top: '20px',
            left: '20px',
            color: 'white',
            fontFamily: 'Arial, sans-serif',
            fontSize: '28px',
            fontWeight: 'bold',
            textShadow: '2px 2px 4px rgba(0,0,0,0.8)',
            zIndex: 10
          }}>
            Deep Space Dynamics' Initial-8 Mission
            <div style={{ fontSize: '14px', fontWeight: 'normal', marginTop: '8px', lineHeight: '1.6' }}>
              <div>Earth-Moon L4/L5 (2 spacecraft)</div>
              <div>Earth-Sun L4/L5 (2 spacecraft)</div>
              <div>Venus-Sun L4/L5 (2 spacecraft)</div>
              <div>Mars-Sun L4/L5 (2 spacecraft)</div>
            </div>
          </div>

          <div style={{
            position: 'absolute',
            bottom: '30px',
            left: '50%',
            transform: 'translateX(-50%)',
            display: 'flex',
            gap: '10px',
            zIndex: 10
          }}>
            <button
              onClick={handlePlayPause}
              style={{
                padding: '15px 30px',
                fontSize: '18px',
                fontWeight: 'bold',
                backgroundColor: isPlaying ? '#ff4444' : '#00ff88',
                color: '#000',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                boxShadow: '0 4px 8px rgba(0,0,0,0.4)'
              }}
            >
              {isPlaying ? '⏸ Pause' : '▶ Play'}
            </button>
            
            <button
              onClick={handleReset}
              style={{
                padding: '15px 30px',
                fontSize: '18px',
                fontWeight: 'bold',
                backgroundColor: '#4444ff',
                color: '#fff',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                boxShadow: '0 4px 8px rgba(0,0,0,0.4)'
              }}
            >
              ⟲ Reset
            </button>
          </div>

          <div style={{
            position: 'absolute',
            bottom: '110px',
            right: '20px',
            color: 'white',
            fontFamily: 'Arial, sans-serif',
            fontSize: '14px',
            textAlign: 'right',
            zIndex: 10,
            backgroundColor: 'rgba(0,0,0,0.8)',
            padding: '18px',
            borderRadius: '10px',
            border: '2px solid rgba(255,255,255,0.3)'
          }}>
            <div style={{ marginBottom: '12px', fontSize: '18px', fontWeight: 'bold' }}>8 Neuman Spacecraft:</div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', marginBottom: '10px' }}>
              <span>Earth-Moon L4/L5 (2)</span>
              <div style={{ width: '18px', height: '18px', backgroundColor: '#00ffff', marginLeft: '12px', borderRadius: '3px', boxShadow: '0 0 12px #00ffff' }} />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', marginBottom: '10px' }}>
              <span>Earth-Sun L4/L5 (2)</span>
              <div style={{ width: '18px', height: '18px', backgroundColor: '#00ff88', marginLeft: '12px', borderRadius: '3px', boxShadow: '0 0 12px #00ff88' }} />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', marginBottom: '10px' }}>
              <span>Venus-Sun L4/L5 (2)</span>
              <div style={{ width: '18px', height: '18px', backgroundColor: '#ff00ff', marginLeft: '12px', borderRadius: '3px', boxShadow: '0 0 12px #ff00ff' }} />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
              <span>Mars-Sun L4/L5 (2)</span>
              <div style={{ width: '18px', height: '18px', backgroundColor: '#ffff00', marginLeft: '12px', borderRadius: '3px', boxShadow: '0 0 12px #ffff00' }} />
            </div>
          </div>
        </>
      )}

      {!loaded && (
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          color: 'white',
          fontSize: '24px'
        }}>
          Loading animation...
        </div>
      )}
    </div>
  );
};

export default NeumanConstellationAnimation;
