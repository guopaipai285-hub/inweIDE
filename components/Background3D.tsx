import React, { useEffect, useRef, useState } from 'react';

export const Background3D: React.FC = () => {
    const containerRef = useRef<HTMLDivElement>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (!containerRef.current) return;

        let cleanup: (() => void) | null = null;

        // 动态导入 Three.js
        import('three').then((THREE) => {
            setIsLoading(false);

            const container = containerRef.current;
            if (!container) return;

            const scene = new THREE.Scene();
            scene.background = new THREE.Color(0xF3F0E4);

            const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
            camera.position.z = 5;

            const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
            renderer.setSize(window.innerWidth, window.innerHeight);
            renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
            renderer.outputColorSpace = THREE.SRGBColorSpace;
            renderer.domElement.style.position = 'fixed';
            renderer.domElement.style.top = '0';
            renderer.domElement.style.left = '0';
            // Add minimal contrast/saturation filter matching previous design
            renderer.domElement.style.filter = 'contrast(1.05) saturate(1.1)';
            container.appendChild(renderer.domElement);

            const textureLoader = new THREE.TextureLoader();
            let bgGroup: InstanceType<typeof THREE.Group>;
            let bgPlane: InstanceType<typeof THREE.Mesh>;
            let imageAspect = 1;

            const resizeBackground = () => {
                if (!bgGroup || !bgPlane) return;

                const dist = camera.position.z;
                const vFOV = THREE.MathUtils.degToRad(camera.fov);
                const visibleHeight = 2 * Math.tan(vFOV / 2) * dist;
                const visibleWidth = visibleHeight * camera.aspect;

                const parallaxMargin = 1.1;
                // "Cover" Logic using Math.max to ensure NO GAPS
                const scaleX = Math.max(visibleWidth, visibleHeight * imageAspect) * parallaxMargin;
                const scaleY = scaleX / imageAspect;

                bgPlane.scale.set(scaleX, scaleY, 1);
                // Shift down by 0.6 to safely cover the bottom gap during parallax movement
                bgGroup.position.y = -visibleHeight / 2 + scaleY / 2 - 0.6;
            };

            textureLoader.load('/hero-bg.png', (texture) => {
                texture.colorSpace = THREE.SRGBColorSpace;
                imageAspect = texture.image.width / texture.image.height;

                bgGroup = new THREE.Group();
                scene.add(bgGroup);

                const geometry = new THREE.PlaneGeometry(1, 1);
                const material = new THREE.MeshBasicMaterial({ map: texture, transparent: true });
                bgPlane = new THREE.Mesh(geometry, material);
                bgGroup.add(bgPlane);

                resizeBackground();
            });

            let mouseX = 0;
            let mouseY = 0;
            let isMouseMoving = false;
            let mouseTimeout: NodeJS.Timeout;

            const onMouseMove = (e: MouseEvent) => {
                mouseX = (e.clientX / window.innerWidth) * 2 - 1;
                mouseY = -(e.clientY / window.innerHeight) * 2 + 1;

                isMouseMoving = true;
                clearTimeout(mouseTimeout);

                mouseTimeout = setTimeout(() => {
                    isMouseMoving = false;
                }, 2000); // 2秒后停止渲染

                if (!animationId) {
                    animate();
                }
            };
            window.addEventListener('mousemove', onMouseMove);

            let animationId: number = 0;
            const animate = () => {
                if (isMouseMoving) {
                    if (bgPlane) {
                        bgPlane.position.x += (mouseX * 0.5 - bgPlane.position.x) * 0.05;
                        bgPlane.position.y += (mouseY * 0.5 - bgPlane.position.y) * 0.05;
                    }
                    renderer.render(scene, camera);
                    animationId = requestAnimationFrame(animate);
                } else {
                    animationId = 0;
                }
            };

            const onResize = () => {
                camera.aspect = window.innerWidth / window.innerHeight;
                camera.updateProjectionMatrix();
                renderer.setSize(window.innerWidth, window.innerHeight);
                resizeBackground();
            };
            window.addEventListener('resize', onResize);

            cleanup = () => {
                window.removeEventListener('resize', onResize);
                window.removeEventListener('mousemove', onMouseMove);
                clearTimeout(mouseTimeout);
                if (animationId) {
                    cancelAnimationFrame(animationId);
                }
                container.removeChild(renderer.domElement);
                renderer.dispose();
            };
        }).catch((error) => {
            console.error('Failed to load Three.js:', error);
            setIsLoading(false);
        });

        return () => {
            cleanup?.();
        };
    }, []);

    return (
        <div ref={containerRef} className="absolute inset-0 w-full h-full pointer-events-none z-0">
            {isLoading && (
                <div className="absolute inset-0 bg-[#F3F0E4]" />
            )}
        </div>
    );
};
