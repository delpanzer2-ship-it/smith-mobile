'use client';

import { useEffect, useRef, useCallback } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  opacity: number;
  color: string;
  type: 'dot' | 'line' | 'glow' | 'triangle' | 'square';
  rotation: number;
  rotationSpeed: number;
  life: number;
  maxLife: number;
}

export function ParticleBackground({ 
  particleCount = 60, 
  connectionDistance = 120,
  accentColor = '#00ffcc',
  secondaryColor = '#0099ff',
  tertiaryColor = '#aa00ff',
  enableInteraction = true,
  density = 1,
}: {
  particleCount?: number;
  connectionDistance?: number;
  accentColor?: string;
  secondaryColor?: string;
  tertiaryColor?: string;
  enableInteraction?: boolean;
  density?: number;
} = {}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>();
  const particlesRef = useRef<Particle[]>([]);
  const mouseRef = useRef<{ x: number; y: number; active: boolean }>({ x: 0, y: 0, active: false });
  const timeRef = useRef(0);

  const initParticles = useCallback((width: number, height: number) => {
    const colors = [accentColor, secondaryColor, tertiaryColor];
    particlesRef.current = Array.from({ length: Math.floor(particleCount * density) }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.8,
      vy: (Math.random() - 0.5) * 0.8,
      radius: Math.random() * 2.5 + 0.5,
      opacity: Math.random() * 0.6 + 0.1,
      color: colors[Math.floor(Math.random() * colors.length)],
      type: Math.random() > 0.95 ? 'glow' : Math.random() > 0.85 ? 'triangle' : Math.random() > 0.7 ? 'square' : Math.random() > 0.4 ? 'dot' : 'line',
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 0.02,
      life: 0,
      maxLife: Math.random() * 300 + 100,
    }));
  }, [particleCount, density, accentColor, secondaryColor, tertiaryColor]);

  const animate = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width, height } = canvas;
    timeRef.current += 0.016;
    
    ctx.clearRect(0, 0, width, height);

    const particles = particlesRef.current;
    const mouse = mouseRef.current;

    // Update and draw particles
    particles.forEach((p, i) => {
      // Mouse interaction
      if (mouse.active && enableInteraction) {
        const dx = mouse.x - p.x;
        const dy = mouse.y - p.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        if (dist < 200 && dist > 0) {
          const force = (200 - dist) / 200 * 0.03;
          p.vx += (dx / dist) * force;
          p.vy += (dy / dist) * force;
        }
      }

      // Subtle flow field
      const flowX = Math.sin(p.y * 0.01 + timeRef.current * 0.5) * 0.02;
      const flowY = Math.cos(p.x * 0.01 + timeRef.current * 0.3) * 0.02;
      p.vx += flowX;
      p.vy += flowY;

      // Update position
      p.x += p.vx;
      p.y += p.vy;
      p.rotation += p.rotationSpeed;
      p.life++;

      // Respawn if dead or out of bounds
      if (p.life > p.maxLife || p.x < -50 || p.x > width + 50 || p.y < -50 || p.y > height + 50) {
        const side = Math.floor(Math.random() * 4);
        switch (side) {
          case 0: p.x = Math.random() * width; p.y = -20; p.vy = Math.abs(p.vy); break;
          case 1: p.x = width + 20; p.y = Math.random() * height; p.vx = -Math.abs(p.vx); break;
          case 2: p.x = Math.random() * width; p.y = height + 20; p.vy = -Math.abs(p.vy); break;
          case 3: p.x = -20; p.y = Math.random() * height; p.vx = Math.abs(p.vx); break;
        }
        p.life = 0;
        p.maxLife = Math.random() * 300 + 100;
      }

      // Velocity damping
      p.vx *= 0.995;
      p.vy *= 0.995;

      // Draw particle
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.globalAlpha = p.opacity;

      switch (p.type) {
        case 'glow': {
          const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, p.radius * 6);
          gradient.addColorStop(0, p.color);
          gradient.addColorStop(0.5, p.color + '40');
          gradient.addColorStop(1, 'transparent');
          ctx.fillStyle = gradient;
          ctx.beginPath();
          ctx.arc(0, 0, p.radius * 6, 0, Math.PI * 2);
          ctx.fill();
          break;
        }
        case 'triangle': {
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.moveTo(0, -p.radius * 2);
          ctx.lineTo(p.radius * 1.73, p.radius);
          ctx.lineTo(-p.radius * 1.73, p.radius);
          ctx.closePath();
          ctx.fill();
          // Glow
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 10;
          ctx.fill();
          ctx.shadowBlur = 0;
          break;
        }
        case 'square': {
          ctx.fillStyle = p.color;
          const size = p.radius * 1.5;
          ctx.fillRect(-size, -size, size * 2, size * 2);
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 8;
          ctx.fillRect(-size, -size, size * 2, size * 2);
          ctx.shadowBlur = 0;
          break;
        }
        case 'line': {
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 1.5;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(-p.radius * 2, 0);
          ctx.lineTo(p.radius * 2, 0);
          ctx.stroke();
          break;
        }
        default: { // dot
          const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, p.radius * 3);
          gradient.addColorStop(0, p.color);
          gradient.addColorStop(1, 'transparent');
          ctx.fillStyle = gradient;
          ctx.beginPath();
          ctx.arc(0, 0, p.radius * 3, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.restore();
    });

    // Draw connections
    ctx.strokeStyle = `rgba(0, 255, 204, 0.05)`;
    ctx.lineWidth = 0.5;

    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const p1 = particles[i];
        const p2 = particles[j];
        const dx = p1.x - p2.x;
        const dy = p1.y - p2.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < connectionDistance) {
          const opacity = (1 - dist / connectionDistance) * 0.1;
          ctx.strokeStyle = `rgba(0, 255, 204, ${opacity})`;
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.stroke();
        }
      }
    }

    // Mouse connections
    if (mouse.active && enableInteraction) {
      particles.forEach(p => {
        const dx = p.x - mouse.x;
        const dy = p.y - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        if (dist < connectionDistance * 1.5) {
          const opacity = (1 - dist / (connectionDistance * 1.5)) * 0.15;
          ctx.strokeStyle = `rgba(0, 255, 204, ${opacity})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();
        }
      });
    }

    animationRef.current = requestAnimationFrame(animate);
  }, [connectionDistance, enableInteraction]);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    mouseRef.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    };
  }, []);

  const handleMouseLeave = useCallback(() => {
    mouseRef.current.active = false;
  }, []);

  const handleTouchMove = useCallback((e: TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const touch = e.touches[0];
    mouseRef.current = {
      x: touch.clientX - rect.left,
      y: touch.clientY - rect.top,
      active: true,
    };
  }, []);

  const handleTouchEnd = useCallback(() => {
    mouseRef.current.active = false;
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initParticles(canvas.width, canvas.height);
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseleave', handleMouseLeave);
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('touchend', handleTouchEnd);
    
    animationRef.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [animate, handleMouseMove, handleMouseLeave, handleTouchMove, handleTouchEnd, initParticles]);

  return (
    <canvas
      ref={canvasRef}
      style={{ 
        position: 'fixed', 
        top: 0, 
        left: 0, 
        width: '100%', 
        height: '100%', 
        pointerEvents: 'none', 
        zIndex: 0 
      }}
      aria-hidden="true"
    />
  );
}