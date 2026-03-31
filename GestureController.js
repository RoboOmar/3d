export class GestureController {
    constructor() {
        this.lastGesture = null;
        this.lastChangeTime = 0;
        this.cooldown = 1000; // ms between shape changes to prevent flickering
    }

    detect(handLandmarks) {
        if (!handLandmarks || handLandmarks.length === 0) return null;

        const landmarks = handLandmarks[0];

        // Finger States (Extended or not)
        const thumbOpen = this.isThumbOpen(landmarks);
        const indexOpen = this.isFingerOpen(landmarks, 8, 6); // Index tip vs pip
        const middleOpen = this.isFingerOpen(landmarks, 12, 10);
        const ringOpen = this.isFingerOpen(landmarks, 16, 14);
        const pinkyOpen = this.isFingerOpen(landmarks, 20, 18);

        const extendedCount = [thumbOpen, indexOpen, middleOpen, ringOpen, pinkyOpen].filter(Boolean).length;

        // Map count to shapes
        let gesture = 'unknown';
        if (extendedCount === 0 || extendedCount === 1) gesture = 'sphere'; // Fist/Pointer
        else if (extendedCount === 2) gesture = 'heart'; // Victory/Peace
        else if (extendedCount === 3) gesture = 'flower';
        else if (extendedCount === 4) gesture = 'saturn';
        else if (extendedCount === 5) gesture = 'random';

        return gesture;
    }

    // Helper: Simple check if finger tip is above detection point (y is inverted in screen space usually, but 3D...)
    // MediaPipe Y: 0 is top, 1 is bottom. So "Open" means tip.y < joint.y (higher on screen)
    // IMPORTANT: This simple check assumes hand is upright. 
    // A more robust way is distance from wrist compared to joint distance, but Y check is fast for demo.
    isFingerOpen(landmarks, tipIdx, jointIdx) {
        return landmarks[tipIdx].y < landmarks[jointIdx].y;
    }

    isThumbOpen(landmarks) {
        // Thumb is tricky, usually check x difference for right hand... 
        // For simplicity, let's just use x distance from wrist vs index knuckle
        // Or just checking if tip.x is "far" from index MCP.
        const tip = landmarks[4];
        const indexMCP = landmarks[5];
        // Calculate distance
        const dx = tip.x - indexMCP.x;
        const dy = tip.y - indexMCP.y;
        return Math.sqrt(dx * dx + dy * dy) > 0.05; // Threshold
    }
}
