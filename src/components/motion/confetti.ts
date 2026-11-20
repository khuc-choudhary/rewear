"use client";
import confetti from "canvas-confetti";

const COLORS = ["#D9734E", "#F2D58A", "#A8B89A", "#1F3D2B", "#F5F0E8"];

export function fireConfetti() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const end = Date.now() + 900;
  const frame = () => {
    confetti({ particleCount: 6, angle: 60, spread: 70, origin: { x: 0, y: 0.7 }, colors: COLORS, zIndex: 200 });
    confetti({ particleCount: 6, angle: 120, spread: 70, origin: { x: 1, y: 0.7 }, colors: COLORS, zIndex: 200 });
    if (Date.now() < end) requestAnimationFrame(frame);
  };
  confetti({ particleCount: 140, spread: 100, startVelocity: 45, origin: { y: 0.55 }, colors: COLORS, scalar: 1.1, zIndex: 200 });
  frame();
}
