import * as THREE from 'three';

export const Shapes = {
    getSphere: (count, radius = 5) => {
        const positions = [];
        for (let i = 0; i < count; i++) {
            const phi = Math.acos(-1 + (2 * i) / count);
            const theta = Math.sqrt(count * Math.PI) * phi;

            positions.push(
                radius * Math.cos(theta) * Math.sin(phi),
                radius * Math.sin(theta) * Math.sin(phi),
                radius * Math.cos(phi)
            );
        }
        return positions;
    },

    getHeart: (count, scale = 0.3) => {
        const positions = [];
        for (let i = 0; i < count; i++) {
            const t = Math.random() * Math.PI * 2;
            const u = Math.random() * Math.PI; // Full sphere distribution for volume

            // Heart formula adaptation
            // x = 16sin^3(t)
            // y = 13cos(t) - 5cos(2t) - 2cos(3t) - cos(4t)
            // z = variates for 3D depth

            // Re-mapping for a better 3D volume heart
            const x = 16 * Math.pow(Math.sin(t), 3);
            const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
            const z = (Math.random() - 0.5) * 4; // Thickness

            positions.push(x * scale, y * scale, z * scale);
        }
        return positions;
    },

    getSaturn: (count) => {
        const positions = [];
        const planetRatio = 0.4;
        const planetCount = Math.floor(count * planetRatio);
        const ringCount = count - planetCount;

        // Planet (Sphere)
        const planetPos = Shapes.getSphere(planetCount, 2.5);
        positions.push(...planetPos);

        // Rings (Disc)
        for (let i = 0; i < ringCount; i++) {
            const angle = Math.random() * Math.PI * 2;
            const distance = 4 + Math.random() * 2; // Ring radius range

            positions.push(
                Math.cos(angle) * distance,
                (Math.random() - 0.5) * 0.2, // Thin profile
                Math.sin(angle) * distance
            );
        }
        return positions;
    },

    getFlower: (count, scale = 2) => {
        const positions = [];
        for (let i = 0; i < count; i++) {
            // Rose curve: r = cos(k * theta)
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.random() * Math.PI;
            const r = Math.sin(3 * theta) * scale + scale; // 3 petals

            positions.push(
                r * Math.cos(theta) * Math.sin(phi),
                r * Math.sin(theta) * Math.sin(phi),
                r * Math.cos(phi)
            );
        }
        return positions;
    },

    // Initial random cloud
    getRandom: (count, range = 10) => {
        const positions = [];
        for (let i = 0; i < count; i++) {
            positions.push(
                (Math.random() - 0.5) * range,
                (Math.random() - 0.5) * range,
                (Math.random() - 0.5) * range
            );
        }
        return positions;
    }
};
