import React, { useEffect, useRef } from 'react';

export const ParticleCursor: React.FC = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let width = window.innerWidth;
        let height = window.innerHeight;
        canvas.width = width;
        canvas.height = height;

        let particles: any[] = [];
        let cursor = { x: 0, y: 0 };
        let lastCursor = { x: 0, y: 0 };
        let hue = 0;

        const options = {
            size: 3, // Thinned
            lifeSpeed: 0.005, // Long trail
            gravity: 0.1
        };

        const resize = () => {
            width = window.innerWidth;
            height = window.innerHeight;
            canvas.width = width;
            canvas.height = height;
        };

        const addParticle = () => {
            const dist = Math.hypot(cursor.x - lastCursor.x, cursor.y - lastCursor.y);
            const steps = Math.min(dist, 10) || 1;

            for (let i = 0; i < steps; i++) {
                const t = i / steps;
                const x = lastCursor.x + (cursor.x - lastCursor.x) * t;
                const y = lastCursor.y + (cursor.y - lastCursor.y) * t;

                const angle = Math.random() * Math.PI * 2;
                const speed = Math.random() * 0.5 + 0.2; // Tight spread

                particles.push({
                    x: x,
                    y: y,
                    vx: Math.cos(angle) * speed,
                    vy: Math.sin(angle) * speed,
                    life: 1,
                    size: (Math.random() * 0.5 + 0.5) * options.size,
                    color: `hsl(${hue + Math.random() * 30}, 100%, 50%)`,
                    gravity: 0.1
                });
            }
            lastCursor.x = cursor.x;
            lastCursor.y = cursor.y;
        };

        const onMouseMove = (e: MouseEvent) => {
            cursor.x = e.clientX;
            cursor.y = e.clientY;
            hue = (hue + 5) % 360;
            addParticle();
        };

        let animationId: number;
        const animate = () => {
            ctx.clearRect(0, 0, width, height);

            for (let i = particles.length - 1; i >= 0; i--) {
                const p = particles[i];
                p.life -= options.lifeSpeed;

                if (p.life <= 0) {
                    particles.splice(i, 1);
                    continue;
                }

                p.vx *= 0.95;
                p.vy *= 0.95;
                p.vy += p.gravity;

                p.x += p.vx;
                p.y += p.vy;

                ctx.globalAlpha = p.life;
                ctx.fillStyle = p.color;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
                ctx.fill();
            }
            animationId = requestAnimationFrame(animate);
        };

        window.addEventListener('resize', resize);
        document.addEventListener('mousemove', onMouseMove);
        animate();

        return () => {
            window.removeEventListener('resize', resize);
            document.removeEventListener('mousemove', onMouseMove);
            cancelAnimationFrame(animationId);
        };
    }, []);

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
                zIndex: 9999
            }}
        />
    );
};
