
import React, { useEffect, useRef } from 'react';
import { BreathAction, VisualPattern } from '../types';

interface BreathingVisualProps {
  action: BreathAction;
  progress: number; // 0 to 1 based on phase duration
  duration: number;
  pattern?: VisualPattern;
}

const BreathingVisual: React.FC<BreathingVisualProps> = ({ action, progress, pattern = 'interference' }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  // Breath Modulation State
  const paramsRef = useRef({ 
    pattern,
    targetIntensity: 0,
    targetScale: 1,
    label: '',
    ringColor: 'border-white'
  });

  // --- 1. CALCULATE TARGETS (React Logic) ---
  let targetIntensity = 0;
  let targetScale = 1;
  let labelText = '';
  let targetRingColor = 'border-white';

  switch (action) {
    case BreathAction.INHALE:
      targetIntensity = progress; 
      targetScale = 1 + (progress * 0.4); 
      labelText = 'Inhale';
      break;
    case BreathAction.EXHALE:
      targetIntensity = 1 - progress;
      targetScale = 1.4 - (progress * 0.4);
      labelText = 'Exhale';
      break;
    case BreathAction.HOLD_FULL:
      targetIntensity = 1;
      targetScale = 1.45;
      labelText = 'Hold';
      break;
    case BreathAction.HOLD_EMPTY:
      targetIntensity = 0;
      targetScale = 1;
      labelText = 'Empty';
      targetRingColor = 'border-gray-600';
      break;
    case BreathAction.PREPARE:
      targetIntensity = 0;
      targetScale = 1;
      labelText = 'Ready';
      break;
  }

  // Sync props to ref
  useEffect(() => {
    paramsRef.current.pattern = pattern;
    paramsRef.current.label = labelText;
    paramsRef.current.ringColor = targetRingColor;
    paramsRef.current.targetIntensity = targetIntensity;
    paramsRef.current.targetScale = targetScale;
  }, [pattern, labelText, targetRingColor, action, targetIntensity, targetScale]);


  // --- 2. ANIMATION LOOP (Canvas Logic) ---
  const currentValues = useRef({ intensity: 0, scale: 1 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    let animationId: number;
    const startGlobalTime = performance.now();

    const handleResize = () => {
        const dpr = window.devicePixelRatio || 1;
        const width = Math.ceil(window.innerWidth);
        const height = Math.ceil(window.innerHeight);
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        ctx.scale(dpr, dpr);
        canvas.style.width = '100%';
        canvas.style.height = '100%';
    };
    window.addEventListener('resize', handleResize);
    handleResize();

    // --- ALGORITHMS (Dark Mode: White Lines) ---

    // 1. INFINITE TUNNEL
    const drawTunnel = (ctx: CanvasRenderingContext2D, w: number, h: number, time: number, intensity: number) => {
        const cx = w / 2;
        const cy = h / 2;
        const maxDist = Math.max(w, h) * 0.7;
        
        const spacing = 60;
        const speed = 40; 
        
        const offset = (time * speed) % spacing;
        
        ctx.lineWidth = 1.5 + intensity * 3;
        const warp = 1 + intensity * 0.2;

        for (let r = offset; r < maxDist; r += spacing) {
            const norm = r / maxDist; // 0 to 1
            const drawRadius = Math.pow(norm, warp) * maxDist;

            if (drawRadius < 1) continue;

            const alpha = norm < 0.1 ? norm * 10 : (norm > 0.9 ? (1 - norm) * 10 : 1);
            
            ctx.beginPath();
            ctx.arc(cx, cy, drawRadius, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(255,255,255,${alpha * 0.8})`;
            ctx.stroke();
        }
    };

    // 2. HYPNOTIC SPIRAL
    const drawSpiral = (ctx: CanvasRenderingContext2D, w: number, h: number, time: number, intensity: number) => {
        const cx = w / 2;
        const cy = h / 2;
        const maxR = Math.sqrt(cx*cx + cy*cy) * 1.1;
        
        ctx.save();
        ctx.translate(cx, cy);
        
        const rotationSpeed = 0.5;
        ctx.rotate(time * -rotationSpeed);
        
        const coilTightness = 0.15 + (intensity * 0.05); 
        
        const arms = 2; 
        
        for (let i = 0; i < arms; i++) {
            ctx.beginPath();
            const angleOffset = Math.PI * i;
            
            for (let r = 10; r < maxR; r += 5) {
                const theta = angleOffset + Math.log(r) * (1 / coilTightness);
                const x = Math.cos(theta) * r;
                const y = Math.sin(theta) * r;
                
                if (r === 10) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            
            ctx.lineWidth = 4 + intensity * 10;
            ctx.lineCap = 'round';
            // White spiral
            ctx.strokeStyle = i === 0 ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.1)'; 
            ctx.stroke();
        }
        ctx.restore();
    };

    // 3. TRIANGLE TUNNEL
    const drawGeometric = (ctx: CanvasRenderingContext2D, w: number, h: number, time: number, intensity: number) => {
        const cx = w / 2;
        const cy = h / 2;
        const maxDist = Math.max(w, h);
        
        const spacing = 80;
        const speed = 50; 
        const offset = (time * speed) % spacing;

        const baseRotation = time * 0.2;

        ctx.lineWidth = 2 + intensity * 2;
        ctx.lineJoin = 'miter';

        for (let r = offset; r < maxDist; r += spacing) {
            const norm = r / maxDist;
            const size = r;
            
            const twist = norm * (Math.PI / 2) * (1 + intensity);
            const rotation = baseRotation + twist;

            const alpha = norm < 0.1 ? norm * 10 : (norm > 0.8 ? (1 - norm) * 5 : 1);
            ctx.strokeStyle = `rgba(255,255,255,${alpha})`;

            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(rotation);
            
            ctx.beginPath();
            const height = size * (Math.sqrt(3)/2);
            ctx.moveTo(0, -size);
            ctx.lineTo(size * Math.cos(Math.PI/6), size * Math.sin(Math.PI/6));
            ctx.lineTo(-size * Math.cos(Math.PI/6), size * Math.sin(Math.PI/6));
            ctx.closePath();
            ctx.stroke();
            
            ctx.restore();
        }
    };

    // 4. LIQUID MOIRE (Interference)
    const drawInterference = (ctx: CanvasRenderingContext2D, w: number, h: number, time: number, intensity: number) => {
        const cx = w / 2;
        const cy = h / 2;
        const maxR = Math.max(w, h);
        
        const ringSpacing = 15;
        ctx.lineWidth = 1.5;
        
        const moveX = Math.cos(time * 0.5) * (30 + intensity * 50);
        const moveY = Math.sin(time * 0.7) * (30 + intensity * 50);
        
        ctx.beginPath();
        
        // Layer 1
        ctx.strokeStyle = 'rgba(255,255,255,0.2)';
        for (let r = 0; r < maxR; r += ringSpacing) {
             ctx.moveTo(cx + r, cy);
             ctx.arc(cx, cy, r, 0, Math.PI * 2);
        }
        ctx.stroke();

        // Layer 2
        ctx.beginPath();
        ctx.strokeStyle = `rgba(255,255,255,${0.4 + intensity * 0.4})`;
        for (let r = 0; r < maxR; r += ringSpacing) {
             ctx.moveTo(cx + moveX + r, cy + moveY);
             ctx.arc(cx + moveX, cy + moveY, r, 0, Math.PI * 2);
        }
        ctx.stroke();
    };

    const drawWaves = (ctx: CanvasRenderingContext2D, w: number, h: number, time: number, intensity: number) => {
         const cx = w / 2;
         ctx.lineWidth = 1.5;
         ctx.strokeStyle = 'rgba(255,255,255,0.8)';
         
         const lineSpacing = 25; 
         const flowY = time * 40; 
         const amplitude = 30 + (intensity * 40); 
 
         for (let x = 0; x <= w; x += lineSpacing) {
             ctx.beginPath();
             const xFactor = (x - cx) / w; 
             const freq = 0.01;
             for (let y = -50; y <= h + 50; y += 30) {
                 const wave = Math.sin((y - flowY) * freq + xFactor * 8);
                 const xOffset = wave * amplitude;
                 if (y === -50) ctx.moveTo(x + xOffset, y);
                 else ctx.lineTo(x + xOffset, y);
             }
             ctx.stroke();
         }
    };


    const render = (timestamp: number) => {
        const time = (timestamp - startGlobalTime) * 0.001;
        
        const targetI = paramsRef.current.targetIntensity;
        const targetS = paramsRef.current.targetScale;
        const ease = 0.05; 
        
        currentValues.current.intensity += (targetI - currentValues.current.intensity) * ease;
        currentValues.current.scale += (targetS - currentValues.current.scale) * ease;
        
        const { intensity } = currentValues.current;
        const p = paramsRef.current.pattern;

        const width = canvas.width / (window.devicePixelRatio || 1);
        const height = canvas.height / (window.devicePixelRatio || 1);
        
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0); 
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // BLACK Background
        ctx.fillStyle = '#000000'; 
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        const dpr = window.devicePixelRatio || 1;
        ctx.scale(dpr, dpr);

        if (p === 'waves') drawWaves(ctx, width, height, time, intensity);
        else if (p === 'spiral') drawSpiral(ctx, width, height, time, intensity);
        else if (p === 'geometric') drawGeometric(ctx, width, height, time, intensity);
        else if (p === 'interference') drawInterference(ctx, width, height, time, intensity);
        else drawTunnel(ctx, width, height, time, intensity); 

        ctx.restore();

        animationId = requestAnimationFrame(render);
    };

    animationId = requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationId);
    };
  }, []);

  // --- DOM Circle Animation ---
  const circleRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
     let animId: number;
     const updateCircle = () => {
        if (circleRef.current) {
             const targetS = paramsRef.current.targetScale;
             const currentS = parseFloat(circleRef.current.dataset.scale || "1");
             const dist = targetS - currentS;
             const nextS = currentS + dist * 0.1;
             circleRef.current.style.transform = `scale(${nextS})`;
             circleRef.current.dataset.scale = nextS.toString();
        }
        animId = requestAnimationFrame(updateCircle);
     };
     animId = requestAnimationFrame(updateCircle);
     return () => cancelAnimationFrame(animId);
  }, []);

  return (
    <>
        <div className="fixed inset-0 z-0">
             <canvas ref={canvasRef} className="block w-full h-full" />
             {/* Gradient Fade to Black */}
             <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.8)_70%,#000000_100%)] pointer-events-none"></div>
        </div>

        <div className="fixed inset-0 z-10 flex items-center justify-center pointer-events-none">
            <div 
                ref={circleRef}
                data-scale="1"
                className={`relative flex items-center justify-center rounded-full bg-black border-[1.5px] ${paramsRef.current.ringColor}`}
                style={{
                    width: 'min(40vw, 220px)', 
                    height: 'min(40vw, 220px)',
                    boxShadow: '0 0 50px rgba(255,255,255, 0.1), inset 0 0 20px rgba(255,255,255,0.05)'
                }}
            >
                <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
            </div>
            <div className="absolute mt-[min(50vw,280px)] flex flex-col items-center justify-center">
                 <h2 className="text-xl md:text-2xl font-serif font-medium text-white bg-black/60 backdrop-blur-md px-6 py-2 rounded-full border border-white/10 tracking-wider transition-all">
                  {paramsRef.current.label}
                </h2>
            </div>
        </div>
    </>
  );
};

export default BreathingVisual;
