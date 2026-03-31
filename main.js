import * as THREE from 'three';
import { Camera } from './Camera.js';
import { ParticleSystem } from './ParticleSystem.js';
import { HandTracker } from './HandTracker.js';
import { GestureController } from './GestureController.js';

class App {
    constructor() {
        this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        this.camera.position.z = 15;

        this.scene = new THREE.Scene();
        this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(window.devicePixelRatio);
        document.getElementById('app').appendChild(this.renderer.domElement);

        this.webcam = new Camera();
        this.handTracker = new HandTracker();
        this.gestureController = new GestureController();
        this.particleSystem = new ParticleSystem(this.scene);

        this.clock = new THREE.Clock();

        this.init();
    }

    async init() {
        try {
            console.log('Loading AI Models...');
            await this.handTracker.init();

            console.log('Starting Webcam...');
            await this.webcam.start();

            // Hide loading screen
            const loading = document.getElementById('loading');
            if (loading) loading.style.display = 'none';

            console.log('App Initialized');
            this.animate();

            window.addEventListener('resize', this.onWindowResize.bind(this));
        } catch (error) {
            console.error('Initialization failed:', error);
            const loading = document.getElementById('loading');

            if (error.name === 'NotAllowedError' || error.message.includes('Permission denied')) {
                loading.innerText = '⚠️ Camera Access Denied\nPlease click the lock/camera icon in your address bar and allow camera access, then refresh.';
            } else if (error.name === 'NotFoundError') {
                loading.innerText = '⚠️ No Camera Found\nPlease ensure your webcam is connected.';
            } else {
                loading.innerText = 'Error: ' + error.message;
            }
        }
    }

    onWindowResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }

    animate() {
        requestAnimationFrame(this.animate.bind(this));

        const deltaTime = this.clock.getDelta();

        const handData = this.handTracker.detect(this.webcam.video);

        if (handData && handData.landmarks && handData.landmarks.length > 0) {
            const gesture = this.gestureController.detect(handData.landmarks);

            if (gesture) {
                document.getElementById('gesture-name').innerText = gesture;

                if (gesture !== this.particleSystem.currentShape) {
                    this.particleSystem.setShape(gesture);
                    document.getElementById('shape-name').innerText = gesture;
                }
            }
        } else {
            document.getElementById('gesture-name').innerText = 'None';
        }

        this.particleSystem.update(deltaTime, handData);

        this.renderer.render(this.scene, this.camera);
    }
}

new App();
