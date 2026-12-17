import React, { useEffect, useRef } from "react";
import { onModalOpen, onModalClose } from "../lib/modal-events";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  size: number;
  fadeDirection: 1 | -1;
}

export default function StarParticles() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Set canvas size
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    const particles: Particle[] = [];
    const particleCount = 30;

    // Initialize particles
    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.1,
        vy: (Math.random() - 0.5) * 0.1,
        alpha: Math.random() * 0.5 + 0.3,
        size: Math.random() * 1.5 + 0.5,
        fadeDirection: Math.random() > 0.5 ? 1 : -1,
      });
    }

    let animationId: number | null = null;
    let openModals = 0;

    const animate = () => {
      // Clear canvas
      ctx.fillStyle = "rgba(0, 0, 0, 0.1)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Update and draw particles
      particles.forEach((particle) => {
        // Update position
        particle.x += particle.vx;
        particle.y += particle.vy;

        // Wrap around edges
        if (particle.x < 0) particle.x = canvas.width;
        if (particle.x > canvas.width) particle.x = 0;
        if (particle.y < 0) particle.y = canvas.height;
        if (particle.y > canvas.height) particle.y = 0;

        // Update alpha (twinkling effect)
        particle.alpha += particle.fadeDirection * 0.01;
        if (particle.alpha >= 0.8) particle.fadeDirection = -1;
        if (particle.alpha <= 0.2) particle.fadeDirection = 1;

        // Draw star
        ctx.fillStyle = `rgba(255, 255, 255, ${particle.alpha})`;
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        ctx.fill();
      });

      animationId = requestAnimationFrame(animate);
    };

    const start = () => {
      if (animationId === null) animationId = requestAnimationFrame(animate);
    };

    const stop = () => {
      if (animationId !== null) cancelAnimationFrame(animationId);
      animationId = null;
    };

    start();

    // Stop animating while a modal covers the header to save frame time
    const removeModalOpenListener = onModalOpen(() => {
      openModals++;
      stop();
    });
    const removeModalCloseListener = onModalClose(() => {
      openModals = Math.max(0, openModals - 1);
      if (openModals === 0) start();
    });

    // Handle resize
    const handleResize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };

    window.addEventListener("resize", handleResize);

    return () => {
      stop();
      removeModalOpenListener();
      removeModalCloseListener();
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: 0,
        opacity: 0.6,
      }}
    />
  );
}
