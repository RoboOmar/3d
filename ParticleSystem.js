import * as THREE from 'three';
import { Shapes } from './Shapes.js';

export class ParticleSystem {
    constructor(scene) {
        this.scene = scene;
        this.particleCount = 12000; // Increased count for density
        this.particles = null;
        this.geometry = null;
        this.material = null;

        // Interaction State
        this.currentShape = 'random';
        this.targetPositions = null;

        // Physics
        this.originalPositions = null;
        this.velocities = null;

        this.init();

        // Initialize with Sphere
        this.setShape('sphere');
    }

    getTexture() {
        const canvas = document.createElement('canvas');
        canvas.width = 32;
        canvas.height = 32;
        const ctx = canvas.getContext('2d');
        const grad = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
        grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
        grad.addColorStop(0.2, 'rgba(255, 255, 255, 0.8)');
        grad.addColorStop(0.5, 'rgba(255, 255, 255, 0.2)');
        grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 32, 32);

        const texture = new THREE.CanvasTexture(canvas);
        return texture;
    }

    init() {
        this.geometry = new THREE.BufferGeometry();
        this.originalPositions = new Float32Array(this.particleCount * 3);
        const positions = new Float32Array(this.particleCount * 3);
        const colors = new Float32Array(this.particleCount * 3);
        const sizes = new Float32Array(this.particleCount);
        this.velocities = new Float32Array(this.particleCount * 3);

        // Initial random
        const initialPos = Shapes.getRandom(this.particleCount, 20);

        const colorPalette = [
            new THREE.Color('#ff0055'), // Pink
            new THREE.Color('#ff5500'), // Orange
            new THREE.Color('#ff0099'), // Magenta
            new THREE.Color('#ffcc00'), // Gold
        ];

        for (let i = 0; i < this.particleCount; i++) {
            positions[i * 3] = initialPos[i * 3];
            positions[i * 3 + 1] = initialPos[i * 3 + 1];
            positions[i * 3 + 2] = initialPos[i * 3 + 2];

            // Random Colors from palette
            const color = colorPalette[Math.floor(Math.random() * colorPalette.length)];
            colors[i * 3] = color.r;
            colors[i * 3 + 1] = color.g;
            colors[i * 3 + 2] = color.b;

            // Random sizes for depth/bokeh effect
            sizes[i] = Math.random() * 2.0;
        }

        this.geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        this.geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        this.geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

        this.material = new THREE.PointsMaterial({
            size: 0.2,
            vertexColors: true,
            map: this.getTexture(),
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            transparent: true,
            opacity: 0.9,
            sizeAttenuation: true
        });

        this.particles = new THREE.Points(this.geometry, this.material);
        this.scene.add(this.particles);

        this.targetPositions = new Float32Array(positions); // Default target is current
    }

    setShape(shapeName) {
        let shapePos = [];
        switch (shapeName) {
            case 'heart': shapePos = Shapes.getHeart(this.particleCount, 0.4); break;
            case 'sphere': shapePos = Shapes.getSphere(this.particleCount, 5); break; // Radius 5
            case 'saturn': shapePos = Shapes.getSaturn(this.particleCount); break;
            case 'flower': shapePos = Shapes.getFlower(this.particleCount, 2); break;
            default: shapePos = Shapes.getRandom(this.particleCount, 15); break;
        }

        // Fill or truncate to match particle count
        // (Shape generators should return exactly count, but safety check)
        for (let i = 0; i < this.particleCount * 3; i++) {
            this.targetPositions[i] = shapePos[i] || 0;
        }

        this.currentShape = shapeName;
    }

    update(deltaTime, handData) {
        if (!this.particles) return;

        const positions = this.geometry.attributes.position.array;

        // Interaction Logic
        let handPos = null;
        if (handData && handData.landmarks && handData.landmarks.length > 0) {
            // Use first hand, index finger tip (8) or palm center (0 or 9)
            // Need to map 0..1 coordinates to -World..+World coordinates
            const landmark = handData.landmarks[0][9];
            // Map x: 0..1 -> -10..10, y: 0..1 -> 10..-10 (inverted Y)
            handPos = new THREE.Vector3(
                (landmark.x - 0.5) * -20,
                (landmark.y - 0.5) * -20,
                (landmark.z) * -10 // Depth
            );
        }

        // Particle Physics Loop
        for (let i = 0; i < this.particleCount; i++) {
            const ix = i * 3;
            const iy = i * 3 + 1;
            const iz = i * 3 + 2;

            // Current velocity
            let vx = this.velocities[ix];
            let vy = this.velocities[iy];
            let vz = this.velocities[iz];

            // Attract to Target (Shape formation)
            const tx = this.targetPositions[ix];
            const ty = this.targetPositions[iy];
            const tz = this.targetPositions[iz];

            vx += (tx - positions[ix]) * 2.0 * deltaTime;
            vy += (ty - positions[iy]) * 2.0 * deltaTime;
            vz += (tz - positions[iz]) * 2.0 * deltaTime;

            // Hand Interaction (Repulsion if close)
            if (handPos) {
                const dx = positions[ix] - handPos.x;
                const dy = positions[iy] - handPos.y;
                const dz = positions[iz] - handPos.z;
                const distSq = dx * dx + dy * dy + dz * dz;

                if (distSq < 15) { // Interaction radius
                    const force = (15 - distSq) * 10.0 * deltaTime;
                    vx += dx * force;
                    vy += dy * force;
                    vz += dz * force;
                }
            }

            // Damping (Friction)
            vx *= 0.92;
            vy *= 0.92;
            vz *= 0.92;

            positions[ix] += vx;
            positions[iy] += vy;
            positions[iz] += vz;

            this.velocities[ix] = vx;
            this.velocities[iy] = vy;
            this.velocities[iz] = vz;
        }

        this.geometry.attributes.position.needsUpdate = true;

        // Slowly rotate the whole system for flavor
        this.particles.rotation.y += deltaTime * 0.1;
    }
}
