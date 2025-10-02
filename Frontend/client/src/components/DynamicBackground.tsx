import { useState, useEffect, useRef, createContext, useContext } from 'react';
import backgroundImage from '@assets/generated_images/Cyberpunk_tech_background_19553b84.png';

interface DynamicBackgroundProps {
  children: React.ReactNode;
}

interface TrailPoint {
  x: number;
  y: number;
}

interface MouseFXContextType {
  setSuppressed: (suppressed: boolean) => void;
}

const MouseFXContext = createContext<MouseFXContextType | null>(null);

export const useMouseFX = () => {
  const context = useContext(MouseFXContext);
  if (!context) {
    throw new Error('useMouseFX must be used within DynamicBackground');
  }
  return context;
};

interface HoverGlowProps {
  children: React.ReactNode;
  as?: string;
  className?: string;
}

interface TextHoverProps {
  children: React.ReactNode;
  as?: string;
  className?: string;
}

interface TileGlowProps {
  children: React.ReactNode;
  className?: string;
}

interface ButtonGlowProps {
  children: React.ReactNode;
  className?: string;
}

export function HoverGlow({ children, as = 'div', className = '', ...props }: HoverGlowProps) {
  const { setSuppressed } = useMouseFX();
  const Component = as as any;

  return (
    <Component
      className={`transition-all duration-200 hover:scale-105 hover:shadow-[0_0_20px_rgba(255,255,255,0.3),0_0_40px_rgba(168,85,247,0.5),0_0_60px_rgba(168,85,247,0.3)] ${className}`}
      onPointerEnter={() => setSuppressed(true)}
      onPointerLeave={() => setSuppressed(false)}
      {...props}
    >
      {children}
    </Component>
  );
}

export function TextHover({ children, as = 'span', className = '', ...props }: TextHoverProps) {
  const { setSuppressed } = useMouseFX();
  const Component = as as any;

  return (
    <Component
      className={`transition-all duration-200 hover:scale-110 ${className}`}
      onPointerEnter={() => setSuppressed(true)}
      onPointerLeave={() => setSuppressed(false)}
      {...props}
    >
      {children}
    </Component>
  );
}

export function TileGlow({ children, className = '', ...props }: TileGlowProps) {
  const { setSuppressed } = useMouseFX();

  return (
    <div
      className={`transition-all duration-200 hover:scale-105 hover:shadow-[0_0_20px_rgba(255,255,255,0.3),0_0_40px_rgba(168,85,247,0.5),0_0_60px_rgba(168,85,247,0.3)] ${className}`}
      onPointerEnter={() => setSuppressed(true)}
      onPointerLeave={() => setSuppressed(false)}
      {...props}
    >
      {children}
    </div>
  );
}

export function ButtonGlow({ children, className = '', ...props }: ButtonGlowProps) {
  const { setSuppressed } = useMouseFX();

  return (
    <div
      className={`transition-all duration-200 hover:shadow-[0_0_15px_rgba(255,255,255,0.4),0_0_30px_rgba(168,85,247,0.6),0_0_45px_rgba(168,85,247,0.4)] ${className}`}
      onPointerEnter={() => setSuppressed(true)}
      onPointerLeave={() => setSuppressed(false)}
      {...props}
    >
      {children}
    </div>
  );
}

interface InteractiveProps {
  children: React.ReactNode;
  className?: string;
}

export function Interactive({ children, className = '', ...props }: InteractiveProps) {
  const { setSuppressed } = useMouseFX();

  return (
    <div
      className={className}
      onPointerEnter={() => setSuppressed(true)}
      onPointerLeave={() => setSuppressed(false)}
      {...props}
    >
      {children}
    </div>
  );
}

export default function DynamicBackground({ children }: DynamicBackgroundProps) {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [trail, setTrail] = useState<TrailPoint[]>([]);
  const [isSuppressed, setIsSuppressed] = useState(false);
  const [rippleScale, setRippleScale] = useState(1);
  const rafRef = useRef<number>();
  const lastMouseTime = useRef(Date.now());

  const contextValue: MouseFXContextType = {
    setSuppressed: setIsSuppressed,
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      // Use clientX and clientY for viewport-relative coordinates
      const x = e.clientX;
      const y = e.clientY;
      
      setMousePos({ x, y });
      lastMouseTime.current = Date.now();

      if (!isSuppressed) {
        // Add current position to trail, keep only last 10 points
        setTrail(prev => {
          const newTrail = [...prev, { x, y }].slice(-10);
          return newTrail;
        });

        // Trigger ripple effect
        setRippleScale(1.5);
        setTimeout(() => setRippleScale(1), 150);
      }
    };

    // Listen to mousemove on the window for consistent coordinates
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [isSuppressed]);

  // Clear trail when suppressed
  useEffect(() => {
    if (isSuppressed) {
      setTrail([]);
    }
  }, [isSuppressed]);

  // Animation loop for smooth trail rendering
  useEffect(() => {
    const animate = () => {
      // Auto-clear trail if mouse hasn't moved for a while
      if (!isSuppressed && Date.now() - lastMouseTime.current > 100) {
        setTrail(prev => {
          if (prev.length > 0) {
            return prev.slice(1); // Remove oldest point
          }
          return prev;
        });
      }
      rafRef.current = requestAnimationFrame(animate);
    };

    rafRef.current = requestAnimationFrame(animate);

    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [isSuppressed]);

  return (
    <MouseFXContext.Provider value={contextValue}>
      <div
        className="relative min-h-screen overflow-x-hidden cursor-none"
        style={{
          backgroundImage: `linear-gradient(rgba(0,0,0,0.7), rgba(0,0,0,0.5)), url(${backgroundImage})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundAttachment: 'fixed'
        }}
      >
        {/* Purple Tapered Trail with Ripple - now fixed to the viewport */}
        {!isSuppressed && (
          <svg 
            className="fixed inset-0 pointer-events-none w-full h-full"
            style={{ zIndex: 5 }}
          >
            <defs>
              <filter id="purpleGlow">
                <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
                <feMerge> 
                  <feMergeNode in="coloredBlur"/>
                  <feMergeNode in="SourceGraphic"/>
                </feMerge>
              </filter>
              <radialGradient id="purpleGradient" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#A855F7" stopOpacity="1" />
                <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0.6" />
              </radialGradient>
            </defs>
            
            {/* Trail particles */}
            {trail.map((point, index) => {
              const progress = index / Math.max(1, trail.length - 1);
              const radius = 8 * progress + 2; // Taper from 2px to 10px
              const opacity = progress * 0.8 + 0.2; // Fade from 0.2 to 1
              
              return (
                <circle
                  key={`${point.x}-${point.y}-${index}`}
                  cx={point.x}
                  cy={point.y}
                  r={radius}
                  fill="url(#purpleGradient)"
                  opacity={opacity}
                  filter="url(#purpleGlow)"
                />
              );
            })}
            
            {/* Ripple effect at cursor */}
            {trail.length > 0 && (
              <circle
                cx={mousePos.x}
                cy={mousePos.y}
                r={12}
                fill="none"
                stroke="#A855F7"
                strokeWidth="2"
                opacity="0.6"
                filter="url(#purpleGlow)"
                style={{
                  transform: `scale(${rippleScale})`,
                  transformOrigin: `${mousePos.x}px ${mousePos.y}px`,
                  transition: 'transform 150ms ease-out'
                }}
              />
            )}
          </svg>
        )}

        {/* Custom Cursor */}
        <div 
          className="fixed pointer-events-none z-50"
          style={{
            left: mousePos.x,
            top: mousePos.y,
            transform: 'translate(-50%, -50%)',
            opacity: 0.8
          }}
        >
          <div className="relative">
            <div 
              className="w-3 h-3 border border-white rounded-full"
              style={{
                boxShadow: '0 0 15px rgba(168,85,247,0.6), inset 0 0 8px rgba(168,85,247,0.4)'
              }}
            />
            <div className="absolute inset-0.5 bg-purple-400 rounded-full opacity-60" />
          </div>
        </div>

        {/* Content */}
        <div className="relative z-10">
          {children}
        </div>
      </div>
    </MouseFXContext.Provider>
  );
}
