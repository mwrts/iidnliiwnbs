import React, { useState, useEffect, useRef } from 'react';

// Palette of varying muted blues for Day Mode
const DAY_BUBBLE_COLORS = [
    '#7696B7', // Brand Blue
    '#8DAAC9', // Lighter
    '#5F7F9F', // Darker
    '#96B0CC', // Pale
    '#6886A5', // Muted
    '#7BA3A8', // Muted Teal
    '#9F9EB5', // Soft Lavender Grey
    '#546E87', // Deep Slate
    '#8F96A3', // Warm Grey Blue
    '#A4B8D1', // Soft Sky
    '#F2C4CE', // Muted Light Pink (New)
];

// Palette of deep space colors for Night Mode
const NIGHT_BUBBLE_COLORS = [
    '#1e293b', // Slate 800
    '#334155', // Slate 700
    '#1e1b4b', // Indigo 950
    '#312e81', // Indigo 900
    '#4338ca', // Indigo 700
    '#0f172a', // Slate 900
    '#3730a3', // Indigo 800
    '#172554', // Blue 950
    '#1e3a8a', // Blue 900
    '#2e1065', // Violet 950
];

interface BackgroundBlobsProps {
    mood?: string;
    isNightMode: boolean;
}

interface BlobEntity {
    id: number;
    x: number;
    y: number;
    vx: number;
    vy: number;
    radius: number; // Target/Physics radius (The real size)
    currentRadius: number; // Visual radius (For animation)
    radiusVelocity: number; // Spring velocity for radius
    baseColor: string; // The "true" color of the blob
    color: string; // Current display color (lerping)
    targetColor: string; // Goal color for smooth transition
    isDragging: boolean;
    mergeCooldown: number; // Timestamp
}

// Helper to blend two hex colors
const blendColors = (c1: string, c2: string, weight: number = 0.5): string => {
    // Clamp weight
    const w = Math.max(0, Math.min(1, weight));
    const hex2rgb = (hex: string) => {
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);
        return [r, g, b];
    };
    const rgb2hex = (r: number, g: number, b: number) => {
        return "#" + [r, g, b].map(x => Math.round(x).toString(16).padStart(2, '0')).join('');
    };

    const [r1, g1, b1] = hex2rgb(c1);
    const [r2, g2, b2] = hex2rgb(c2);

    const r = r1 + (r2 - r1) * w;
    const g = g1 + (g2 - g1) * w;
    const b = b1 + (b2 - b1) * w;

    return rgb2hex(r, g, b);
};

export const BackgroundBlobs: React.FC<BackgroundBlobsProps> = ({ mood = "Calm", isNightMode }) => {
    const [blobs, setBlobs] = useState<BlobEntity[]>([]);
    
    const requestRef = useRef<number>(0);
    const blobsRef = useRef<BlobEntity[]>([]); // Mutable state for physics
    const blobElementsRef = useRef<Map<number, HTMLDivElement>>(new Map()); // DOM Refs
    const dragRef = useRef<{ id: number; offsetX: number; offsetY: number } | null>(null);

    // Get current palette based on mode
    const getCurrentPalette = () => isNightMode ? NIGHT_BUBBLE_COLORS : DAY_BUBBLE_COLORS;

    // Handle Night/Day transition for existing blobs
    useEffect(() => {
        const palette = getCurrentPalette();
        blobsRef.current.forEach(blob => {
            // Assign a new base color from the new palette
            const newColor = palette[Math.floor(Math.random() * palette.length)];
            blob.baseColor = newColor;
            // Note: targetColor is updated in the physics loop based on baseColor
        });
    }, [isNightMode]);

    // Initialize Blobs
    useEffect(() => {
        const createInitialBlob = (id: number, x: number, y: number, vx: number, vy: number, radius: number, colorIdx: number): BlobEntity => {
            const palette = getCurrentPalette();
            const c = palette[colorIdx % palette.length];
            return {
                id, x, y, vx, vy, radius, 
                currentRadius: radius,
                radiusVelocity: 0,
                baseColor: c,
                color: c, 
                targetColor: c, 
                isDragging: false,
                mergeCooldown: 0
            };
        };

        const generateRandomBlobs = () => {
            const width = window.innerWidth;
            const height = window.innerHeight;
            const count = Math.floor(Math.random() * 4) + 3; // 3 to 6 blobs
            const newBlobs: BlobEntity[] = [];

            for (let i = 0; i < count; i++) {
                const radius = Math.random() * 60 + 80; // 80 to 140
                const x = Math.random() * (width - radius * 2) + radius;
                const y = Math.random() * (height - radius * 2) + radius;
                const vx = (Math.random() - 0.5) * 1.5;
                const vy = (Math.random() - 0.5) * 1.5;
                const colorIdx = Math.floor(Math.random() * 10); // arbitrary large palette index
                
                newBlobs.push(createInitialBlob(Date.now() + i, x, y, vx, vy, radius, colorIdx));
            }
            return newBlobs;
        };

        const initialBlobs = generateRandomBlobs();
        blobsRef.current = initialBlobs;
        setBlobs(initialBlobs);
    }, []);

    // Physics Loop
    const updatePhysics = () => {
        let entities = blobsRef.current;
        const width = window.innerWidth;
        const height = window.innerHeight;
        const now = Date.now();
        let structureChanged = false;

        // Dynamic Constants based on Mood
        let BASE_MAX_SPEED = 1.5;
        let WANDER_STRENGTH = 0.02;
        
        switch (mood) {
            case 'Anxious':
                BASE_MAX_SPEED = 3; 
                WANDER_STRENGTH = 0.1;
                break;
            case 'Focused':
                BASE_MAX_SPEED = 1; 
                WANDER_STRENGTH = 0.01;
                break;
            case 'Energetic':
                BASE_MAX_SPEED = 2.5;
                WANDER_STRENGTH = 0.05; 
                break;
            case 'Tired':
                BASE_MAX_SPEED = 0.5;
                WANDER_STRENGTH = 0.005; 
                break;
            case 'Calm':
            default:
                BASE_MAX_SPEED = 1.5;
                WANDER_STRENGTH = 0.02;
        }

        const GRAVITY_STRENGTH = 0.02; 
        const FRICTION = 0.98;
        const COLOR_LERP_FACTOR = 0.05; 
        const RADIUS_SPRING_STRENGTH = 0.15;
        const RADIUS_SPRING_DAMPING = 0.75;
        
        const mergedIds = new Set<number>();
        const deadIds = new Set<number>(); 
        const newBlobs: BlobEntity[] = [];

        // 1. Reset Target Colors
        for (const blob of entities) {
            blob.targetColor = blob.baseColor;
        }

        // 2. Interactions
        for (let i = 0; i < entities.length; i++) {
            if (mergedIds.has(entities[i].id) || deadIds.has(entities[i].id)) continue;
            if (entities[i].radius === 0) continue; 

            for (let j = i + 1; j < entities.length; j++) {
                if (mergedIds.has(entities[j].id) || deadIds.has(entities[j].id)) continue;
                if (entities[j].radius === 0) continue;

                const b1 = entities[i];
                const b2 = entities[j];

                const dx = b2.x - b1.x;
                const dy = b2.y - b1.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                const combinedRadius = b1.radius + b2.radius;
                const attractionRange = combinedRadius * 1.5; 

                if (dist < attractionRange) {
                    const area1 = Math.PI * b1.radius * b1.radius;
                    const area2 = Math.PI * b2.radius * b2.radius;
                    const totalArea = area1 + area2;
                    
                    // Simple color blend for interaction target
                    const expectedMix = blendColors(b1.baseColor, b2.baseColor, area2 / totalArea);

                    const proximity = 1 - (dist / attractionRange); 
                    const blendStrength = Math.min(1, Math.pow(proximity, 2) * 1.5); 

                    b1.targetColor = blendColors(b1.baseColor, expectedMix, blendStrength);
                    b2.targetColor = blendColors(b2.baseColor, expectedMix, blendStrength);

                    if (now > b1.mergeCooldown && now > b2.mergeCooldown) {
                        if (dist < combinedRadius * 0.6) {
                            const newRadius = Math.sqrt(totalArea / Math.PI);
                            const newX = (b1.x * area1 + b2.x * area2) / totalArea;
                            const newY = (b1.y * area1 + b2.y * area2) / totalArea;
                            const newVx = (b1.vx * area1 + b2.vx * area2) / totalArea;
                            const newVy = (b1.vy * area1 + b2.vy * area2) / totalArea;

                            const newBlob: BlobEntity = {
                                id: Date.now() + Math.random(),
                                x: newX,
                                y: newY,
                                vx: newVx,
                                vy: newVy,
                                radius: newRadius,
                                currentRadius: Math.max(b1.currentRadius, b2.currentRadius),
                                radiusVelocity: 2,
                                baseColor: expectedMix,
                                color: b1.color,
                                targetColor: expectedMix,
                                isDragging: b1.isDragging || b2.isDragging,
                                mergeCooldown: 0
                            };
                            
                            if (newBlob.isDragging) {
                                dragRef.current = { 
                                    id: newBlob.id, 
                                    offsetX: 0, 
                                    offsetY: 0 
                                };
                            }

                            newBlobs.push(newBlob);
                            mergedIds.add(b1.id);
                            mergedIds.add(b2.id);
                            structureChanged = true;
                            continue;
                        }

                        const force = GRAVITY_STRENGTH * proximity;
                        if (force > 0) {
                            const fx = (dx / dist) * force;
                            const fy = (dy / dist) * force;
                            if (!b1.isDragging) { b1.vx += fx; b1.vy += fy; }
                            if (!b2.isDragging) { b2.vx -= fx; b2.vy -= fy; }
                        }
                    }
                }
            }
        }

        // 3. Movement & DOM Update
        for (let i = 0; i < entities.length; i++) {
            const blob = entities[i];
            
            // Radius Spring
            const rDiff = blob.radius - blob.currentRadius;
            blob.radiusVelocity += rDiff * RADIUS_SPRING_STRENGTH;
            blob.radiusVelocity *= RADIUS_SPRING_DAMPING;
            blob.currentRadius += blob.radiusVelocity;

            if (blob.radius === 0 && Math.abs(blob.currentRadius) < 1) {
                deadIds.add(blob.id);
                structureChanged = true;
                continue;
            }

            // Lerp Color
            if (blob.color !== blob.targetColor) {
                blob.color = blendColors(blob.color, blob.targetColor, COLOR_LERP_FACTOR);
            }

            // Movement
            if (blob.isDragging) {
                blob.vx = 0; blob.vy = 0;
            } else {
                if (blob.radius > 0) {
                    const r = blob.currentRadius;
                    if (blob.x - r < 0) { blob.x = r; blob.vx *= -1; }
                    if (blob.x + r > width) { blob.x = width - r; blob.vx *= -1; }
                    if (blob.y - r < 0) { blob.y = r; blob.vy *= -1; }
                    if (blob.y + r > height) { blob.y = height - r; blob.vy *= -1; }
                }

                blob.vx += (Math.random() - 0.5) * WANDER_STRENGTH;
                blob.vy += (Math.random() - 0.5) * WANDER_STRENGTH;

                blob.vx *= FRICTION;
                blob.vy *= FRICTION;

                const sizeFactor = Math.max(0.5, Math.min(2.0, 100 / blob.radius));
                const blobMaxSpeed = BASE_MAX_SPEED * sizeFactor;

                const speed = Math.sqrt(blob.vx * blob.vx + blob.vy * blob.vy);
                if (speed > blobMaxSpeed) {
                    blob.vx = (blob.vx / speed) * blobMaxSpeed;
                    blob.vy = (blob.vy / speed) * blobMaxSpeed;
                }

                blob.x += blob.vx;
                blob.y += blob.vy;
            }

            const el = blobElementsRef.current.get(blob.id);
            if (el) {
                const size = Math.max(0, blob.currentRadius * 2);
                el.style.width = `${size}px`;
                el.style.height = `${size}px`;
                el.style.transform = `translate3d(${blob.x - blob.currentRadius}px, ${blob.y - blob.currentRadius}px, 0)`;
                el.style.backgroundColor = blob.color;
                // Add gentle glow in night mode
                el.style.boxShadow = isNightMode ? `0 0 30px ${blob.color}40` : 'none';
            }
        }

        if (structureChanged) {
            const survivingBlobs = entities.filter(b => !mergedIds.has(b.id) && !deadIds.has(b.id));
            const finalBlobs = [...survivingBlobs, ...newBlobs];
            blobsRef.current = finalBlobs;
            setBlobs(finalBlobs);
        }

        requestRef.current = requestAnimationFrame(updatePhysics);
    };

    useEffect(() => {
        requestRef.current = requestAnimationFrame(updatePhysics);
        return () => {
            if (requestRef.current) cancelAnimationFrame(requestRef.current);
        };
    }, [mood, isNightMode]); 

    // Mouse Handlers
    const handleMouseDown = (e: React.MouseEvent, id: number) => {
        if (e.button !== 0) return; 
        e.preventDefault();
        e.stopPropagation();
        const blob = blobsRef.current.find(b => b.id === id);
        if (blob) {
            blob.isDragging = true;
            dragRef.current = { 
                id, 
                offsetX: blob.x - e.clientX, 
                offsetY: blob.y - e.clientY 
            };
        }
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        if (dragRef.current) {
            const blob = blobsRef.current.find(b => b.id === dragRef.current!.id);
            if (blob) {
                blob.x = e.clientX + dragRef.current.offsetX;
                blob.y = e.clientY + dragRef.current.offsetY;
            }
        }
    };

    const handleMouseUp = () => {
        if (dragRef.current) {
            const blob = blobsRef.current.find(b => b.id === dragRef.current!.id);
            if (blob) {
                blob.isDragging = false;
                blob.vx = (Math.random() - 0.5);
                blob.vy = (Math.random() - 0.5);
            }
            dragRef.current = null;
        }
    };

    // Touch Handlers
    const handleTouchStart = (e: React.TouchEvent, id: number) => {
        e.stopPropagation();
        const touch = e.touches[0];
        const blob = blobsRef.current.find(b => b.id === id);
        if (blob) {
            blob.isDragging = true;
            dragRef.current = { 
                id, 
                offsetX: blob.x - touch.clientX, 
                offsetY: blob.y - touch.clientY 
            };
        }
    };

    const handleTouchMove = (e: React.TouchEvent) => {
        if (dragRef.current) {
            const touch = e.touches[0];
            const blob = blobsRef.current.find(b => b.id === dragRef.current!.id);
            if (blob) {
                blob.x = touch.clientX + dragRef.current.offsetX;
                blob.y = touch.clientY + dragRef.current.offsetY;
            }
        }
    };

    const handleTouchEnd = () => {
        if (dragRef.current) {
            const blob = blobsRef.current.find(b => b.id === dragRef.current!.id);
            if (blob) {
                blob.isDragging = false;
                blob.vx = (Math.random() - 0.5);
                blob.vy = (Math.random() - 0.5);
            }
            dragRef.current = null;
        }
    };

    const handleContextMenu = (e: React.MouseEvent, id: number) => {
        e.preventDefault();
        e.stopPropagation();
        const blob = blobsRef.current.find(b => b.id === id);
        if (blob) {
            blob.radius = 0;
            blob.radiusVelocity = -2;
        }
    }

    const handleDoubleClick = (e: React.MouseEvent, id: number) => {
        e.stopPropagation();
        const index = blobsRef.current.findIndex(b => b.id === id);
        if (index === -1) return;

        const parent = blobsRef.current[index];
        if (parent.radius < 32) return;

        const newRadius = parent.radius * 0.707; 
        const speed = 2; 
        const cooldownTime = Date.now() + 1200; 

        const blob1: BlobEntity = {
            ...parent,
            id: Date.now(),
            radius: newRadius,
            currentRadius: newRadius, 
            radiusVelocity: 0,
            vx: -speed, 
            vy: (Math.random() - 0.5),
            isDragging: false,
            mergeCooldown: cooldownTime,
            targetColor: parent.baseColor
        };

        const blob2: BlobEntity = {
            ...parent,
            id: Date.now() + 1,
            radius: newRadius,
            currentRadius: newRadius, 
            radiusVelocity: 0,
            vx: speed, 
            vy: (Math.random() - 0.5),
            isDragging: false,
            mergeCooldown: cooldownTime,
            targetColor: parent.baseColor
        };

        const newBlobs = [...blobsRef.current];
        newBlobs.splice(index, 1, blob1, blob2);
        blobsRef.current = newBlobs;
        setBlobs(newBlobs); 
    };

    const handleBackgroundDoubleClick = (e: React.MouseEvent) => {
        const palette = getCurrentPalette();
        const c = palette[Math.floor(Math.random() * palette.length)];
        const targetR = Math.random() * 40 + 60;
        const newBlob: BlobEntity = {
            id: Date.now(),
            x: e.clientX,
            y: e.clientY,
            vx: (Math.random() - 0.5),
            vy: (Math.random() - 0.5),
            radius: targetR,
            currentRadius: 0, 
            radiusVelocity: 10,
            baseColor: c,
            color: c,
            targetColor: c,
            isDragging: false,
            mergeCooldown: Date.now() + 500
        };
        blobsRef.current.push(newBlob);
        setBlobs([...blobsRef.current]); 
    };

    const handleWheel = (e: React.WheelEvent, id: number) => {
        const blob = blobsRef.current.find(b => b.id === id);
        if (blob) {
            const SENSITIVITY = 0.1;
            const delta = -e.deltaY * SENSITIVITY;
            const MIN_RADIUS = 30;
            const MAX_RADIUS = 400;
            blob.radius = Math.max(MIN_RADIUS, Math.min(MAX_RADIUS, blob.radius + delta));
        }
    };

    return (
        <div 
            className="fixed inset-0 z-0 overflow-hidden pointer-events-auto select-none bg-brand-white dark:bg-slate-950 transition-colors duration-1000 touch-none"
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            onDoubleClick={handleBackgroundDoubleClick}
        >
            <div className="absolute inset-0 opacity-50 dark:opacity-40" style={{ filter: "url('#goo')" }}>
                {blobs.map(blob => (
                    <div
                        key={blob.id}
                        ref={(el) => {
                            if (el) blobElementsRef.current.set(blob.id, el);
                            else blobElementsRef.current.delete(blob.id);
                        }}
                        onMouseDown={(e) => handleMouseDown(e, blob.id)}
                        onTouchStart={(e) => handleTouchStart(e, blob.id)}
                        onContextMenu={(e) => handleContextMenu(e, blob.id)}
                        onDoubleClick={(e) => handleDoubleClick(e, blob.id)}
                        onWheel={(e) => handleWheel(e, blob.id)}
                        className="absolute rounded-full cursor-grab active:cursor-grabbing transition-shadow duration-300"
                        style={{
                            top: 0,
                            left: 0,
                            width: blob.currentRadius * 2,
                            height: blob.currentRadius * 2,
                            backgroundColor: blob.color,
                            transform: `translate3d(${blob.x - blob.currentRadius}px, ${blob.y - blob.currentRadius}px, 0)`,
                            willChange: 'transform, background-color, width, height',
                        }}
                    />
                ))}
            </div>
             <div className="absolute inset-0 bg-white/20 dark:bg-black/20 bg-[url('https://www.transparenttextures.com/patterns/noise.png')] opacity-50 mix-blend-overlay pointer-events-none"></div>
        </div>
    );
};