import * as THREE from 'three';

// Scene setup
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x1a1a1a);

// Camera setup
const camera = new THREE.PerspectiveCamera(
    75,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
);

// Renderer setup
const container = document.getElementById('canvas-container');
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(container.clientWidth, container.clientHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
container.appendChild(renderer.domElement);

// Lighting
const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
scene.add(ambientLight);

const directionalLight1 = new THREE.DirectionalLight(0xffffff, 0.8);
directionalLight1.position.set(5, 10, 5);
directionalLight1.castShadow = true;
directionalLight1.shadow.mapSize.width = 2048;
directionalLight1.shadow.mapSize.height = 2048;
scene.add(directionalLight1);

const directionalLight2 = new THREE.DirectionalLight(0xffffff, 0.4);
directionalLight2.position.set(-5, -5, -5);
scene.add(directionalLight2);

// Motor components group
const motorGroup = new THREE.Group();
scene.add(motorGroup);

// Stator (permanent magnets)
const statorGroup = new THREE.Group();
const magnetGeometry = new THREE.BoxGeometry(1, 0.3, 0.8);
const northMagnetMaterial = new THREE.MeshStandardMaterial({ 
    color: 0x4169E1,
    metalness: 0.8,
    roughness: 0.2
});
const southMagnetMaterial = new THREE.MeshStandardMaterial({ 
    color: 0xDC143C,
    metalness: 0.8,
    roughness: 0.2
});

// Create 4 magnets (2 north, 2 south, alternating)
const magnetPositions = [
    { pos: [0, 2.5, 0], material: northMagnetMaterial, label: 'N' },
    { pos: [2.5, 0, 0], material: southMagnetMaterial, label: 'S' },
    { pos: [0, -2.5, 0], material: northMagnetMaterial, label: 'N' },
    { pos: [-2.5, 0, 0], material: southMagnetMaterial, label: 'S' }
];

magnetPositions.forEach(({ pos, material, label }) => {
    const magnet = new THREE.Mesh(magnetGeometry, material);
    magnet.position.set(...pos);
    magnet.castShadow = true;
    magnet.receiveShadow = true;
    
    // Add label
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    canvas.width = 64;
    canvas.height = 64;
    context.fillStyle = 'white';
    context.font = '48px Arial';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText(label, 32, 32);
    
    const texture = new THREE.CanvasTexture(canvas);
    const labelMaterial = new THREE.SpriteMaterial({ map: texture });
    const sprite = new THREE.Sprite(labelMaterial);
    sprite.scale.set(0.5, 0.5, 1);
    sprite.position.set(pos[0], pos[1] + 0.4, pos[2]);
    statorGroup.add(sprite);
    statorGroup.add(magnet);
});

motorGroup.add(statorGroup);

// Rotor (armature) core
const rotorGroup = new THREE.Group();
const rotorCoreGeometry = new THREE.CylinderGeometry(1.2, 1.2, 0.6, 16);
const rotorCoreMaterial = new THREE.MeshStandardMaterial({ 
    color: 0x888888,
    metalness: 0.5,
    roughness: 0.5
});
const rotorCore = new THREE.Mesh(rotorCoreGeometry, rotorCoreMaterial);
rotorCore.rotation.x = Math.PI / 2;
rotorCore.castShadow = true;
rotorCore.receiveShadow = true;
rotorGroup.add(rotorCore);

// Rotor coils (windings)
const coilGeometry = new THREE.TorusGeometry(0.15, 0.05, 8, 16);
const coilMaterial = new THREE.MeshStandardMaterial({ 
    color: 0xB87333,
    metalness: 0.7,
    roughness: 0.3
});

// Create 4 coils around the rotor
const coilPositions = [
    { angle: 0, offset: 1.5 },
    { angle: Math.PI / 2, offset: 1.5 },
    { angle: Math.PI, offset: 1.5 },
    { angle: 3 * Math.PI / 2, offset: 1.5 }
];

coilPositions.forEach(({ angle, offset }) => {
    const coilGroup = new THREE.Group();
    
    // Create multiple turns for each coil
    for (let i = 0; i < 8; i++) {
        const coil = new THREE.Mesh(coilGeometry, coilMaterial);
        const turnAngle = angle + (i * 0.3);
        coil.position.x = Math.cos(turnAngle) * offset;
        coil.position.y = Math.sin(turnAngle) * offset;
        coil.position.z = (i - 4) * 0.08;
        coil.rotation.z = turnAngle + Math.PI / 2;
        coil.castShadow = true;
        coilGroup.add(coil);
    }
    
    rotorGroup.add(coilGroup);
});

// Commutator
const commutatorGeometry = new THREE.CylinderGeometry(0.6, 0.6, 0.4, 16);
const commutatorMaterial = new THREE.MeshStandardMaterial({ 
    color: 0xD2691E,
    metalness: 0.9,
    roughness: 0.1
});
const commutator = new THREE.Mesh(commutatorGeometry, commutatorMaterial);
commutator.rotation.x = Math.PI / 2;
commutator.position.z = -0.8;
commutator.castShadow = true;
commutator.receiveShadow = true;
rotorGroup.add(commutator);

// Commutator segments (visual detail)
const segmentGeometry = new THREE.BoxGeometry(0.15, 0.15, 0.42);
const segmentMaterial = new THREE.MeshStandardMaterial({ 
    color: 0xFFA500,
    metalness: 0.9,
    roughness: 0.1
});

for (let i = 0; i < 4; i++) {
    const segment = new THREE.Mesh(segmentGeometry, segmentMaterial);
    const angle = (i * Math.PI * 2) / 4;
    segment.position.x = Math.cos(angle) * 0.6;
    segment.position.y = Math.sin(angle) * 0.6;
    segment.position.z = -0.8;
    segment.rotation.z = angle;
    rotorGroup.add(segment);
}

motorGroup.add(rotorGroup);

// Brushes
const brushGeometry = new THREE.BoxGeometry(0.3, 0.3, 0.8);
const brushMaterial = new THREE.MeshStandardMaterial({ 
    color: 0xFFD700,
    metalness: 0.6,
    roughness: 0.4
});

const brush1 = new THREE.Mesh(brushGeometry, brushMaterial);
brush1.position.set(0.9, 0, -0.8);
brush1.castShadow = true;
brush1.receiveShadow = true;
motorGroup.add(brush1);

const brush2 = new THREE.Mesh(brushGeometry, brushMaterial);
brush2.position.set(-0.9, 0, -0.8);
brush2.castShadow = true;
brush2.receiveShadow = true;
motorGroup.add(brush2);

// Brush holders (small supports)
const holderGeometry = new THREE.CylinderGeometry(0.1, 0.1, 0.5);
const holderMaterial = new THREE.MeshStandardMaterial({ color: 0x444444 });

const holder1 = new THREE.Mesh(holderGeometry, holderMaterial);
holder1.position.set(0.9, -0.65, -0.8);
motorGroup.add(holder1);

const holder2 = new THREE.Mesh(holderGeometry, holderMaterial);
holder2.position.set(-0.9, -0.65, -0.8);
motorGroup.add(holder2);

// Axle/Shaft
const shaftGeometry = new THREE.CylinderGeometry(0.2, 0.2, 3, 16);
const shaftMaterial = new THREE.MeshStandardMaterial({ 
    color: 0xCCCCCC,
    metalness: 0.8,
    roughness: 0.2
});
const shaft = new THREE.Mesh(shaftGeometry, shaftMaterial);
shaft.rotation.x = Math.PI / 2;
shaft.castShadow = true;
rotorGroup.add(shaft);

// Position camera
camera.position.set(0, 0, 8);
camera.lookAt(0, 0, 0);

// Animation variables
let isPlaying = false;
let rotationSpeed = 0.02;
let currentRotation = 0;

// Controls
const playPauseBtn = document.getElementById('play-pause-btn');
const speedSlider = document.getElementById('speed-slider');
const speedValue = document.getElementById('speed-value');
const resetBtn = document.getElementById('reset-btn');

playPauseBtn.addEventListener('click', () => {
    isPlaying = !isPlaying;
    playPauseBtn.textContent = isPlaying ? '⏸ Pause' : '▶ Play';
});

speedSlider.addEventListener('input', (e) => {
    rotationSpeed = parseFloat(e.target.value) * 0.02;
    speedValue.textContent = parseFloat(e.target.value).toFixed(1) + ' A';
});

resetBtn.addEventListener('click', () => {
    currentRotation = 0;
    rotorGroup.rotation.z = 0;
    isPlaying = false;
    playPauseBtn.textContent = '▶ Play';
});

// Mouse controls for rotation
let isDragging = false;
let previousMousePosition = { x: 0, y: 0 };

container.addEventListener('mousedown', (e) => {
    isDragging = true;
    previousMousePosition = { x: e.clientX, y: e.clientY };
});

container.addEventListener('mousemove', (e) => {
    if (isDragging) {
        const deltaX = e.clientX - previousMousePosition.x;
        const deltaY = e.clientY - previousMousePosition.y;
        
        motorGroup.rotation.y += deltaX * 0.01;
        motorGroup.rotation.x += deltaY * 0.01;
        
        previousMousePosition = { x: e.clientX, y: e.clientY };
    }
});

container.addEventListener('mouseup', () => {
    isDragging = false;
});

container.addEventListener('mouseleave', () => {
    isDragging = false;
});

// Touch controls for mobile
let touchStart = null;

container.addEventListener('touchstart', (e) => {
    if (e.touches.length === 1) {
        touchStart = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    }
});

container.addEventListener('touchmove', (e) => {
    if (e.touches.length === 1 && touchStart) {
        const deltaX = e.touches[0].clientX - touchStart.x;
        const deltaY = e.touches[0].clientY - touchStart.y;
        
        motorGroup.rotation.y += deltaX * 0.01;
        motorGroup.rotation.x += deltaY * 0.01;
        
        touchStart = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    }
});

container.addEventListener('touchend', () => {
    touchStart = null;
});

// Animation loop
function animate() {
    requestAnimationFrame(animate);
    
    if (isPlaying) {
        currentRotation += rotationSpeed;
        rotorGroup.rotation.z = currentRotation;
    }
    
    renderer.render(scene, camera);
}

// Handle window resize
function handleResize() {
    const width = container.clientWidth;
    const height = container.clientHeight;
    
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
}

window.addEventListener('resize', handleResize);

// Add orbital controls hint
const hint = document.createElement('div');
hint.style.cssText = `
    position: absolute;
    top: 10px;
    left: 10px;
    color: white;
    background: rgba(0, 0, 0, 0.5);
    padding: 8px 12px;
    border-radius: 5px;
    font-size: 12px;
    pointer-events: none;
`;
hint.textContent = '💡 Drag to rotate view';
container.style.position = 'relative';
container.appendChild(hint);

// Start animation
animate();

