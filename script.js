// Advanced Freelancer Portfolio Website - Enhanced JavaScript

// Global variables
let scene, camera, renderer, animationId;
let cubes = [];
let spheres = [];
let heroVisible = true;

// Feature states
let featuresOpen = false;
let voiceEnabled = false;
let soundEnabled = false;
let particlesEnabled = false;
let recording = false;
let aiOpen = false;
let sessionStartTime = Date.now();
let frameCount = 0;
let lastFPSUpdate = Date.now();

// Audio and Voice Recognition
let recognition;
let mediaRecorder;
let recordedChunks = [];
let audioContext;
let soundEffects = {};

// Theme system
const themes = {
    default: { bg: 'linear-gradient(135deg, #0f0f23 0%, #1a1a2e 50%, #16213e 100%)', primary: '#64ffda', secondary: '#bb86fc' },
    sunset: { bg: 'linear-gradient(135deg, #ff6b35 0%, #f7931e 50%, #ff4757 100%)', primary: '#ff6b35', secondary: '#f7931e' },
    forest: { bg: 'linear-gradient(135deg, #2d5016 0%, #3e7b27 50%, #56ab2f 100%)', primary: '#56ab2f', secondary: '#3e7b27' },
    royal: { bg: 'linear-gradient(135deg, #667eea 0%, #764ba2 50%, #8e44ad 100%)', primary: '#667eea', secondary: '#764ba2' },
    neon: { bg: 'linear-gradient(135deg, #ff0099 0%, #493240 50%, #f027b5 100%)', primary: '#ff0099', secondary: '#f027b5' }
};

// Initialize everything when page loads
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    init3DScene();
    setupContactForm();
    setupFloatingLabels();
    setupControls();
    initializeAdvancedFeatures();
    animate();
    setupScrollEffects();
}

// 3D Scene Setup
function init3DScene() {
    scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x0f0f23, 50, 200);

    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 0, 30);

    renderer = new THREE.WebGLRenderer({ 
        canvas: document.getElementById('threejs-canvas'),
        antialias: true,
        alpha: true 
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x0f0f23, 0.8);

    // Add lighting
    const ambientLight = new THREE.AmbientLight(0x404040, 0.6);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0x64ffda, 1);
    directionalLight.position.set(10, 10, 5);
    scene.add(directionalLight);

    const pointLight = new THREE.PointLight(0xbb86fc, 0.8, 100);
    pointLight.position.set(-10, -10, 10);
    scene.add(pointLight);

    createFloatingObjects();
    addEnvironmentEffects();
    window.addEventListener('resize', onWindowResize);
}

function createFloatingObjects() {
    // Create cubes
    const cubeGeometry = new THREE.BoxGeometry(2, 2, 2);
    const cubeMaterial = new THREE.MeshPhongMaterial({ 
        color: 0x64ffda,
        transparent: true,
        opacity: 0.7
    });

    for (let i = 0; i < 5; i++) {
        const cube = new THREE.Mesh(cubeGeometry, cubeMaterial.clone());
        cube.position.set(
            (Math.random() - 0.5) * 40,
            (Math.random() - 0.5) * 40,
            (Math.random() - 0.5) * 40
        );
        cube.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
        cubes.push(cube);
        scene.add(cube);
    }

    // Create spheres
    const sphereGeometry = new THREE.SphereGeometry(1.5, 16, 16);
    const sphereMaterial = new THREE.MeshPhongMaterial({ 
        color: 0xbb86fc,
        transparent: true,
        opacity: 0.6
    });

    for (let i = 0; i < 3; i++) {
        const sphere = new THREE.Mesh(sphereGeometry, sphereMaterial.clone());
        sphere.position.set(
            (Math.random() - 0.5) * 50,
            (Math.random() - 0.5) * 50,
            (Math.random() - 0.5) * 30
        );
        spheres.push(sphere);
        scene.add(sphere);
    }
}

function animate() {
    animationId = requestAnimationFrame(animate);
    frameCount++;

    // Rotate cubes
    cubes.forEach((cube, index) => {
        cube.rotation.x += 0.01 * (index + 1);
        cube.rotation.y += 0.01 * (index + 1);
        cube.position.y += Math.sin(Date.now() * 0.001 + index) * 0.02;
    });

    // Float spheres
    spheres.forEach((sphere, index) => {
        sphere.position.y += Math.sin(Date.now() * 0.002 + index * 2) * 0.03;
        sphere.rotation.y += 0.005 * (index + 1);
    });

    // Animate particles
    if (window.advancedParticles) {
        window.advancedParticles.rotation.y += 0.005;
        const positions = window.advancedParticles.geometry.attributes.position.array;
        for (let i = 0; i < positions.length; i += 3) {
            positions[i + 1] += Math.sin(Date.now() * 0.001 + i) * 0.01;
        }
        window.advancedParticles.geometry.attributes.position.needsUpdate = true;
    }

    // Handle premium particles
    scene.children.forEach(child => {
        if (child.userData && child.userData.direction) {
            child.position.add(child.userData.direction.clone().multiplyScalar(child.userData.speed));
            if (child.material.opacity) {
                child.material.opacity = Math.max(0, child.material.opacity - 0.005);
            }
        }
    });

    camera.position.x += (Math.sin(Date.now() * 0.0005) - camera.position.x) * 0.02;
    renderer.render(scene, camera);
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

// Login Form Functions
function setupLoginForm() {
    const loginForm = document.getElementById('loginForm');
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        handleLogin();
    });
}

function handleLogin() {
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const loginBtn = document.querySelector('.login-btn');
    
    if (!email || !password) {
        showNotification('Please fill in all fields', 'error');
        return;
    }
    
    loginBtn.classList.add('loading');
    
    setTimeout(() => {
        loginBtn.classList.remove('loading');
        showSuccessMessage();
        hideLogin();
    }, 2000);
}

function demoLogin() {
    const loginBtn = document.querySelector('.login-btn');
    loginBtn.classList.add('loading');
    
    document.getElementById('email').value = 'demo@example.com';
    document.getElementById('password').value = 'demo123';
    triggerFloatingLabels();
    
    setTimeout(() => {
        loginBtn.classList.remove('loading');
        showSuccessMessage();
        hideLogin();
    }, 1500);
}

function socialLogin(platform) {
    showNotification(`Connecting to ${platform.charAt(0).toUpperCase() + platform.slice(1)}...`, 'info');
    setTimeout(() => {
        showSuccessMessage();
        hideLogin();
    }, 1500);
}

function togglePassword() {
    const passwordInput = document.getElementById('password');
    const passwordToggle = document.querySelector('.password-toggle i');
    
    if (passwordInput.type === 'password') {
        passwordInput.type = 'text';
        passwordToggle.classList.remove('fa-eye');
        passwordToggle.classList.add('fa-eye-slash');
    } else {
        passwordInput.type = 'password';
        passwordToggle.classList.remove('fa-eye-slash');
        passwordToggle.classList.add('fa-eye');
    }
}

// Floating Labels
function setupFloatingLabels() {
    const inputs = document.querySelectorAll('.input-group input');
    
    inputs.forEach(input => {
        input.addEventListener('focus', () => {
            input.parentElement.classList.add('focused');
        });
        
        input.addEventListener('blur', () => {
            if (!input.value) {
                input.parentElement.classList.remove('focused');
            }
        });
        
        input.addEventListener('input', () => {
            if (input.value) {
                input.parentElement.classList.add('has-value');
            } else {
                input.parentElement.classList.remove('has-value');
            }
        });
    });
}

function triggerFloatingLabels() {
    const inputs = document.querySelectorAll('.input-group input');
    inputs.forEach(input => {
        if (input.value) {
            input.parentElement.classList.add('has-value');
        }
    });
}

// Login Overlay Management
function showLogin() {
    const loginOverlay = document.getElementById('loginOverlay');
    const mainContent = document.getElementById('mainContent');
    
    loginOverlay.classList.remove('hidden');
    mainContent.classList.remove('visible');
    loginVisible = true;
}

function hideLogin() {
    const loginOverlay = document.getElementById('loginOverlay');
    const mainContent = document.getElementById('mainContent');
    
    loginOverlay.classList.add('hidden');
    mainContent.classList.add('visible');
    loginVisible = false;
}

// Control Functions
function setupControls() {
    window.showLogin = showLogin;
    window.toggleAnimation = toggleAnimation;
    window.resetView = resetView;
    window.demoLogin = demoLogin;
    window.socialLogin = socialLogin;
    window.togglePassword = togglePassword;
    window.toggleFeaturesPanel = toggleFeaturesPanel;
    window.changeTheme = changeTheme;
    window.toggleVoiceCommands = toggleVoiceCommands;
    window.enableBiometric = enableBiometric;
    window.toggleParticles = toggleParticles;
    window.toggleSound = toggleSound;
    window.toggleRecording = toggleRecording;
    window.toggleAIAssistant = toggleAIAssistant;
    window.enablePremiumMode = enablePremiumMode;
    window.shareExperience = shareExperience;
    window.handleAIInput = handleAIInput;
    window.sendAIMessage = sendAIMessage;
}

function toggleAnimation() {
    if (animationId) {
        cancelAnimationFrame(animationId);
        animationId = null;
    } else {
        animate();
    }
}

function resetView() {
    camera.position.set(0, 0, 30);
    camera.rotation.set(0, 0, 0);
    
    cubes.forEach((cube, index) => {
        cube.position.set(
            (Math.random() - 0.5) * 40,
            (Math.random() - 0.5) * 40,
            (Math.random() - 0.5) * 40
        );
        cube.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
    });
    
    spheres.forEach((sphere, index) => {
        sphere.position.set(
            (Math.random() - 0.5) * 50,
            (Math.random() - 0.5) * 50,
            (Math.random() - 0.5) * 30
        );
    });
    
    showNotification('View reset successfully!', 'success');
}

// Success Message
function showSuccessMessage() {
    const successMessage = document.getElementById('successMessage');
    successMessage.classList.add('show');
    
    setTimeout(() => {
        successMessage.classList.remove('show');
    }, 3000);
}

// ===== NEW ADVANCED FEATURES =====

function initializeAdvancedFeatures() {
    setupAudioContext();
    setupVoiceRecognition();
    startSessionTimer();
    setupFPSCounter();
    preloadSoundEffects();
    setupMouseInteraction();
    setupKeyboardShortcuts();
    
    // Auto-show features panel briefly
    setTimeout(() => {
        toggleFeaturesPanel();
        setTimeout(() => toggleFeaturesPanel(), 3000);
    }, 2000);
}

// Features Panel
function toggleFeaturesPanel() {
    const panel = document.getElementById('featuresPanel');
    featuresOpen = !featuresOpen;
    panel.classList.toggle('open', featuresOpen);
    
    if (soundEnabled) playSound('click');
}

// Theme Switcher
function changeTheme(themeName) {
    const theme = themes[themeName];
    document.body.className = `theme-${themeName}`;
    document.body.style.background = theme.bg;
    
    if (scene) {
        cubes.forEach(cube => {
            cube.material.color.setHex(parseInt(theme.primary.replace('#', '0x')));
        });
        spheres.forEach(sphere => {
            sphere.material.color.setHex(parseInt(theme.secondary.replace('#', '0x')));
        });
    }
    
    showNotification(`Theme changed to ${themeName}`, 'success');
    if (soundEnabled) playSound('theme');
}

// Voice Commands
function setupVoiceRecognition() {
    if ('webkitSpeechRecognition' in window) {
        recognition = new webkitSpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = false;
        recognition.lang = 'en-US';
        
        recognition.onresult = function(event) {
            const command = event.results[event.results.length - 1][0].transcript.toLowerCase();
            handleVoiceCommand(command);
        };
    }
}

function toggleVoiceCommands() {
    const btn = document.getElementById('voiceBtn');
    const indicator = document.getElementById('voiceIndicator');
    
    if (!recognition) {
        showNotification('Voice recognition not supported', 'error');
        return;
    }
    
    voiceEnabled = !voiceEnabled;
    btn.classList.toggle('active', voiceEnabled);
    
    if (voiceEnabled) {
        recognition.start();
        indicator.classList.add('active');
        showNotification('Voice commands enabled', 'success');
        setTimeout(() => indicator.classList.remove('active'), 3000);
    } else {
        recognition.stop();
        indicator.classList.remove('active');
        showNotification('Voice commands disabled', 'info');
    }
    
    if (soundEnabled) playSound('voice');
}

function handleVoiceCommand(command) {
    console.log('Voice command:', command);
    
    if (command.includes('login') || command.includes('sign in')) {
        showLogin();
        addAIMessage('Opening login form');
    } else if (command.includes('demo')) {
        demoLogin();
        addAIMessage('Starting demo login');
    } else if (command.includes('theme')) {
        if (command.includes('sunset')) changeTheme('sunset');
        else if (command.includes('forest')) changeTheme('forest');
        else if (command.includes('royal')) changeTheme('royal');
        else if (command.includes('neon')) changeTheme('neon');
        else changeTheme('default');
    } else if (command.includes('record')) {
        toggleRecording();
    } else if (command.includes('help')) {
        toggleAIAssistant();
        addAIMessage('Here are some voice commands you can use: "Show login", "Demo login", "Change theme to [sunset/forest/royal/neon]", "Start recording", "Reset view"');
    } else if (command.includes('reset')) {
        resetView();
    }
}

// Biometric Login
function enableBiometric() {
    const overlay = document.getElementById('biometricOverlay');
    const progress = document.getElementById('scanProgress');
    
    overlay.classList.add('active');
    if (soundEnabled) playSound('biometric');
    
    let progressValue = 0;
    const scanInterval = setInterval(() => {
        progressValue += Math.random() * 15;
        progress.style.width = Math.min(progressValue, 100) + '%';
        
        if (progressValue >= 100) {
            clearInterval(scanInterval);
            setTimeout(() => {
                overlay.classList.remove('active');
                showSuccessMessage();
                hideLogin();
                showNotification('Biometric authentication successful!', 'success');
            }, 500);
        }
    }, 100);
}

// Particle Effects
function toggleParticles() {
    const btn = document.getElementById('particleBtn');
    particlesEnabled = !particlesEnabled;
    btn.classList.toggle('active', particlesEnabled);
    
    if (particlesEnabled) {
        addAdvancedParticles();
        showNotification('Particle effects enabled', 'success');
    } else {
        removeParticles();
        showNotification('Particle effects disabled', 'info');
    }
    
    if (soundEnabled) playSound('particles');
}

function addAdvancedParticles() {
    const particleCount = 200;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    
    for (let i = 0; i < particleCount; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 100;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 100;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 100;
        
        colors[i * 3] = Math.random();
        colors[i * 3 + 1] = Math.random();
        colors[i * 3 + 2] = Math.random();
    }
    
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    
    const material = new THREE.PointsMaterial({
        size: 2,
        vertexColors: true,
        transparent: true,
        opacity: 0.8
    });
    
    window.advancedParticles = new THREE.Points(geometry, material);
    scene.add(window.advancedParticles);
}

function removeParticles() {
    if (window.advancedParticles) {
        scene.remove(window.advancedParticles);
        window.advancedParticles = null;
    }
}

// Sound Effects
function setupAudioContext() {
    try {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) {
        console.log('Audio not supported');
    }
}

function preloadSoundEffects() {
    soundEffects = {
        click: { frequency: 800, duration: 0.1 },
        success: { frequency: 600, duration: 0.3 },
        error: { frequency: 300, duration: 0.3 },
        theme: { frequency: 1000, duration: 0.2 },
        voice: { frequency: 1200, duration: 0.2 },
        biometric: { frequency: 900, duration: 0.5 },
        particles: { frequency: 1500, duration: 0.1 }
    };
}

function toggleSound() {
    const btn = document.getElementById('soundBtn');
    soundEnabled = !soundEnabled;
    btn.classList.toggle('active', soundEnabled);
    
    if (soundEnabled) {
        showNotification('Sound effects enabled', 'success');
        playSound('success');
    } else {
        showNotification('Sound effects disabled', 'info');
    }
}

function playSound(type) {
    if (!soundEnabled || !audioContext || !soundEffects[type]) return;
    
    const sound = soundEffects[type];
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.setValueAtTime(sound.frequency, audioContext.currentTime);
    gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + sound.duration);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + sound.duration);
}

// Screen Recording
function toggleRecording() {
    if (!recording) {
        startRecording();
    } else {
        stopRecording();
    }
}

async function startRecording() {
    try {
        const stream = await navigator.mediaDevices.getDisplayMedia({
            video: { mediaSource: 'screen' }
        });
        
        mediaRecorder = new MediaRecorder(stream);
        recordedChunks = [];
        
        mediaRecorder.ondataavailable = function(event) {
            if (event.data.size > 0) {
                recordedChunks.push(event.data);
            }
        };
        
        mediaRecorder.onstop = function() {
            const blob = new Blob(recordedChunks, { type: 'video/webm' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = '3d-showcase-recording.webm';
            a.click();
            showNotification('Recording saved!', 'success');
        };
        
        mediaRecorder.start();
        recording = true;
        
        const btn = document.getElementById('recordBtn');
        btn.classList.add('active');
        btn.innerHTML = '<i class="fas fa-stop"></i> Stop Recording';
        
        showNotification('Recording started', 'success');
        if (soundEnabled) playSound('success');
        
    } catch (err) {
        showNotification('Recording not supported', 'error');
    }
}

function stopRecording() {
    if (mediaRecorder && recording) {
        mediaRecorder.stop();
        recording = false;
        
        const btn = document.getElementById('recordBtn');
        btn.classList.remove('active');
        btn.innerHTML = '<i class="fas fa-video"></i> Record Session';
    }
}

// AI Assistant
function toggleAIAssistant() {
    const assistant = document.getElementById('aiAssistant');
    aiOpen = !aiOpen;
    assistant.classList.toggle('open', aiOpen);
    
    if (aiOpen) {
        addAIMessage("Hello! I'm your AI assistant. I can help you with voice commands, themes, and features. What would you like to know?");
    }
    
    if (soundEnabled) playSound('click');
}

function addAIMessage(text, isUser = false) {
    const messages = document.getElementById('aiMessages');
    const message = document.createElement('div');
    message.className = `ai-message ${isUser ? 'user' : ''}`;
    message.innerHTML = `
        <i class="fas ${isUser ? 'fa-user' : 'fa-robot'}"></i>
        <p>${text}</p>
    `;
    messages.appendChild(message);
    messages.scrollTop = messages.scrollHeight;
}

function handleAIInput(event) {
    if (event.key === 'Enter') {
        sendAIMessage();
    }
}

function sendAIMessage() {
    const input = document.getElementById('aiInput');
    const text = input.value.trim();
    if (!text) return;
    
    addAIMessage(text, true);
    input.value = '';
    
    setTimeout(() => {
        let response = getAIResponse(text.toLowerCase());
        addAIMessage(response);
    }, 500);
}

function getAIResponse(input) {
    if (input.includes('theme')) {
        return "You can change themes using the dropdown in the features panel, or say 'change theme to sunset/forest/royal/neon'";
    } else if (input.includes('voice')) {
        return "Voice commands are available! Try saying 'show login', 'demo login', 'change theme', or 'help' for more options.";
    } else if (input.includes('record')) {
        return "Click the 'Record Session' button to capture your 3D experience. Your browser will ask for permission to record your screen.";
    } else if (input.includes('biometric')) {
        return "Try the biometric login for a futuristic authentication experience! It simulates fingerprint scanning.";
    } else if (input.includes('help')) {
        return "Here's what I can help with: Theme switching, Voice commands, Screen recording, Biometric login, Particle effects, Sound controls";
    } else {
        return "I'm here to help! Ask me about themes, voice commands, recording, or any other features. Type 'help' for a full list.";
    }
}

// Premium Mode
function enablePremiumMode() {
    showNotification('Premium features activated!', 'success');
    
    changeTheme('royal');
    if (!particlesEnabled) toggleParticles();
    if (!soundEnabled) toggleSound();
    
    createPremiumExplosion();
    addAIMessage("Premium mode activated! You now have access to enhanced particle effects, priority voice commands, and exclusive themes.");
}

function createPremiumExplosion() {
    const geometry = new THREE.SphereGeometry(0.1, 8, 8);
    const material = new THREE.MeshBasicMaterial({ color: 0xffd700 });
    
    for (let i = 0; i < 50; i++) {
        const particle = new THREE.Mesh(geometry, material);
        particle.position.set(0, 0, 0);
        scene.add(particle);
        
        const direction = new THREE.Vector3(
            (Math.random() - 0.5) * 2,
            (Math.random() - 0.5) * 2,
            (Math.random() - 0.5) * 2
        ).normalize();
        
        particle.userData = { direction, speed: Math.random() * 0.5 + 0.1 };
        
        setTimeout(() => {
            scene.remove(particle);
        }, 2000);
    }
}

// Share Experience
function shareExperience() {
    if (navigator.share) {
        navigator.share({
            title: '3D Showcase Experience',
            text: 'Check out this amazing 3D login showcase with advanced features!',
            url: window.location.href
        });
    } else {
        navigator.clipboard.writeText(window.location.href);
        showNotification('Link copied to clipboard!', 'success');
    }
    
    if (soundEnabled) playSound('success');
}

// Session Timer
function startSessionTimer() {
    setInterval(() => {
        const elapsed = Date.now() - sessionStartTime;
        const minutes = Math.floor(elapsed / 60000);
        const seconds = Math.floor((elapsed % 60000) / 1000);
        const timeElement = document.getElementById('sessionTime');
        if (timeElement) {
            timeElement.textContent = 
                `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        }
    }, 1000);
}

// FPS Counter
function setupFPSCounter() {
    setInterval(() => {
        const fps = Math.round(frameCount / ((Date.now() - lastFPSUpdate) / 1000));
        const fpsElement = document.getElementById('fpsCounter');
        if (fpsElement) {
            fpsElement.textContent = fps || 60;
        }
        frameCount = 0;
        lastFPSUpdate = Date.now();
    }, 1000);
}

// Mouse Interaction
function setupMouseInteraction() {
    const mouse = new THREE.Vector2();
    const raycaster = new THREE.Raycaster();
    
    document.addEventListener('mousemove', (event) => {
        if (loginVisible) return;
        
        mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
        mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
        
        camera.position.x += (mouse.x * 2 - camera.position.x) * 0.05;
        camera.position.y += (mouse.y * 2 - camera.position.y) * 0.05;
    });
    
    document.addEventListener('click', (event) => {
        if (loginVisible) return;
        
        mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
        mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
        
        raycaster.setFromCamera(mouse, camera);
        
        const intersects = raycaster.intersectObjects([...cubes, ...spheres]);
        
        if (intersects.length > 0) {
            const object = intersects[0].object;
            
            const originalScale = { x: object.scale.x, y: object.scale.y, z: object.scale.z };
            object.scale.set(1.2, 1.2, 1.2);
            
            setTimeout(() => {
                object.scale.set(originalScale.x, originalScale.y, originalScale.z);
            }, 200);
            
            const originalColor = object.material.color.getHex();
            object.material.color.setHex(0xff6b6b);
            
            setTimeout(() => {
                object.material.color.setHex(originalColor);
            }, 500);
            
            if (soundEnabled) playSound('click');
        }
    });
}

// Keyboard Shortcuts
function setupKeyboardShortcuts() {
    document.addEventListener('keydown', (event) => {
        switch (event.key) {
            case 'Escape':
                if (loginVisible) {
                    hideLogin();
                } else {
                    showLogin();
                }
                break;
            case ' ':
                event.preventDefault();
                toggleAnimation();
                break;
            case 'r':
            case 'R':
                resetView();
                break;
        }
    });
}

// Environment Effects
function addEnvironmentEffects() {
    const starGeometry = new THREE.BufferGeometry();
    const starMaterial = new THREE.PointsMaterial({ color: 0xffffff, size: 0.1 });
    
    const starVertices = [];
    for (let i = 0; i < 1000; i++) {
        const x = (Math.random() - 0.5) * 200;
        const y = (Math.random() - 0.5) * 200;
        const z = (Math.random() - 0.5) * 200;
        starVertices.push(x, y, z);
    }
    
    starGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starVertices, 3));
    const stars = new THREE.Points(starGeometry, starMaterial);
    scene.add(stars);
    
    return stars;
}

// Notification System
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <i class="fas ${getNotificationIcon(type)}"></i>
        <span>${message}</span>
    `;
    
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: rgba(255, 255, 255, 0.1);
        backdrop-filter: blur(20px);
        border: 1px solid rgba(255, 255, 255, 0.2);
        border-radius: 12px;
        padding: 16px 20px;
        color: white;
        font-size: 14px;
        z-index: 3000;
        transform: translateX(100%);
        transition: transform 0.3s ease;
        display: flex;
        align-items: center;
        gap: 8px;
        max-width: 300px;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    setTimeout(() => {
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

function getNotificationIcon(type) {
    switch (type) {
        case 'success': return 'fa-check-circle';
        case 'error': return 'fa-exclamation-circle';
        case 'warning': return 'fa-exclamation-triangle';
        default: return 'fa-info-circle';
    }
}

// 3D Scene Setup
function init3DScene() {
    scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x0f0f23, 50, 200);

    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 0, 30);

    renderer = new THREE.WebGLRenderer({ 
        canvas: document.getElementById('threejs-canvas'),
        antialias: true,
        alpha: true 
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x0f0f23, 0.8);

    // Add lighting
    const ambientLight = new THREE.AmbientLight(0x404040, 0.6);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0x64ffda, 1);
    directionalLight.position.set(10, 10, 5);
    scene.add(directionalLight);

    const pointLight = new THREE.PointLight(0xbb86fc, 0.8, 100);
    pointLight.position.set(-10, -10, 10);
    scene.add(pointLight);

    createFloatingObjects();
    addEnvironmentEffects();
    window.addEventListener('resize', onWindowResize);
}

function createFloatingObjects() {
    // Create cubes
    const cubeGeometry = new THREE.BoxGeometry(2, 2, 2);
    const cubeMaterial = new THREE.MeshPhongMaterial({ 
        color: 0x64ffda,
        transparent: true,
        opacity: 0.7
    });

    for (let i = 0; i < 5; i++) {
        const cube = new THREE.Mesh(cubeGeometry, cubeMaterial.clone());
        cube.position.set(
            (Math.random() - 0.5) * 40,
            (Math.random() - 0.5) * 40,
            (Math.random() - 0.5) * 40
        );
        cube.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
        cubes.push(cube);
        scene.add(cube);
    }

    // Create spheres
    const sphereGeometry = new THREE.SphereGeometry(1.5, 16, 16);
    const sphereMaterial = new THREE.MeshPhongMaterial({ 
        color: 0xbb86fc,
        transparent: true,
        opacity: 0.6
    });

    for (let i = 0; i < 3; i++) {
        const sphere = new THREE.Mesh(sphereGeometry, sphereMaterial.clone());
        sphere.position.set(
            (Math.random() - 0.5) * 50,
            (Math.random() - 0.5) * 50,
            (Math.random() - 0.5) * 30
        );
        spheres.push(sphere);
        scene.add(sphere);
    }
}

function animate() {
    animationId = requestAnimationFrame(animate);
    frameCount++;

    // Rotate cubes
    cubes.forEach((cube, index) => {
        cube.rotation.x += 0.01 * (index + 1);
        cube.rotation.y += 0.01 * (index + 1);
        cube.position.y += Math.sin(Date.now() * 0.001 + index) * 0.02;
    });

    // Float spheres
    spheres.forEach((sphere, index) => {
        sphere.position.y += Math.sin(Date.now() * 0.002 + index * 2) * 0.03;
        sphere.rotation.y += 0.005 * (index + 1);
    });

    // Animate particles
    if (window.advancedParticles) {
        window.advancedParticles.rotation.y += 0.005;
        const positions = window.advancedParticles.geometry.attributes.position.array;
        for (let i = 0; i < positions.length; i += 3) {
            positions[i + 1] += Math.sin(Date.now() * 0.001 + i) * 0.01;
        }
        window.advancedParticles.geometry.attributes.position.needsUpdate = true;
    }

    // Handle premium particles
    scene.children.forEach(child => {
        if (child.userData && child.userData.direction) {
            child.position.add(child.userData.direction.clone().multiplyScalar(child.userData.speed));
            if (child.material.opacity) {
                child.material.opacity = Math.max(0, child.material.opacity - 0.005);
            }
        }
    });

    camera.position.x += (Math.sin(Date.now() * 0.0005) - camera.position.x) * 0.02;
    renderer.render(scene, camera);
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

// Login Form Functions
function setupLoginForm() {
    const loginForm = document.getElementById('loginForm');
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        handleLogin();
    });
}

function handleLogin() {
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const loginBtn = document.querySelector('.login-btn');
    
    if (!email || !password) {
        showNotification('Please fill in all fields', 'error');
        return;
    }
    
    loginBtn.classList.add('loading');
    
    setTimeout(() => {
        loginBtn.classList.remove('loading');
        showSuccessMessage();
        hideLogin();
    }, 2000);
}

function demoLogin() {
    const loginBtn = document.querySelector('.login-btn');
    loginBtn.classList.add('loading');
    
    document.getElementById('email').value = 'demo@example.com';
    document.getElementById('password').value = 'demo123';
    triggerFloatingLabels();
    
    setTimeout(() => {
        loginBtn.classList.remove('loading');
        showSuccessMessage();
        hideLogin();
    }, 1500);
}

function socialLogin(platform) {
    showNotification(`Connecting to ${platform.charAt(0).toUpperCase() + platform.slice(1)}...`, 'info');
    setTimeout(() => {
        showSuccessMessage();
        hideLogin();
    }, 1500);
}

function togglePassword() {
    const passwordInput = document.getElementById('password');
    const passwordToggle = document.querySelector('.password-toggle i');
    
    if (passwordInput.type === 'password') {
        passwordInput.type = 'text';
        passwordToggle.classList.remove('fa-eye');
        passwordToggle.classList.add('fa-eye-slash');
    } else {
        passwordInput.type = 'password';
        passwordToggle.classList.remove('fa-eye-slash');
        passwordToggle.classList.add('fa-eye');
    }
}

// Floating Labels
function setupFloatingLabels() {
    const inputs = document.querySelectorAll('.input-group input');
    
    inputs.forEach(input => {
        input.addEventListener('focus', () => {
            input.parentElement.classList.add('focused');
        });
        
        input.addEventListener('blur', () => {
            if (!input.value) {
                input.parentElement.classList.remove('focused');
            }
        });
        
        input.addEventListener('input', () => {
            if (input.value) {
                input.parentElement.classList.add('has-value');
            } else {
                input.parentElement.classList.remove('has-value');
            }
        });
    });
}

function triggerFloatingLabels() {
    const inputs = document.querySelectorAll('.input-group input');
    inputs.forEach(input => {
        if (input.value) {
            input.parentElement.classList.add('has-value');
        }
    });
}

// Login Overlay Management
function showLogin() {
    const loginOverlay = document.getElementById('loginOverlay');
    const mainContent = document.getElementById('mainContent');
    
    loginOverlay.classList.remove('hidden');
    mainContent.classList.remove('visible');
    loginVisible = true;
}

function hideLogin() {
    const loginOverlay = document.getElementById('loginOverlay');
    const mainContent = document.getElementById('mainContent');
    
    loginOverlay.classList.add('hidden');
    mainContent.classList.add('visible');
    loginVisible = false;
}

// Control Functions
function setupControls() {
    window.showLogin = showLogin;
    window.toggleAnimation = toggleAnimation;
    window.resetView = resetView;
    window.demoLogin = demoLogin;
    window.socialLogin = socialLogin;
    window.togglePassword = togglePassword;
    window.toggleFeaturesPanel = toggleFeaturesPanel;
    window.changeTheme = changeTheme;
    window.toggleVoiceCommands = toggleVoiceCommands;
    window.enableBiometric = enableBiometric;
    window.toggleParticles = toggleParticles;
    window.toggleSound = toggleSound;
    window.toggleRecording = toggleRecording;
    window.toggleAIAssistant = toggleAIAssistant;
    window.enablePremiumMode = enablePremiumMode;
    window.shareExperience = shareExperience;
    window.handleAIInput = handleAIInput;
    window.sendAIMessage = sendAIMessage;
}

function toggleAnimation() {
    if (animationId) {
        cancelAnimationFrame(animationId);
        animationId = null;
    } else {
        animate();
    }
}

function resetView() {
    camera.position.set(0, 0, 30);
    camera.rotation.set(0, 0, 0);
    
    cubes.forEach((cube, index) => {
        cube.position.set(
            (Math.random() - 0.5) * 40,
            (Math.random() - 0.5) * 40,
            (Math.random() - 0.5) * 40
        );
        cube.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
    });
    
    spheres.forEach((sphere, index) => {
        sphere.position.set(
            (Math.random() - 0.5) * 50,
            (Math.random() - 0.5) * 50,
            (Math.random() - 0.5) * 30
        );
    });
    
    showNotification('View reset successfully!', 'success');
}

// Success Message
function showSuccessMessage() {
    const successMessage = document.getElementById('successMessage');
    successMessage.classList.add('show');
    
    setTimeout(() => {
        successMessage.classList.remove('show');
    }, 3000);
}

// ===== NEW ADVANCED FEATURES =====

function initializeAdvancedFeatures() {
    setupAudioContext();
    setupVoiceRecognition();
    startSessionTimer();
    setupFPSCounter();
    preloadSoundEffects();
    setupMouseInteraction();
    setupKeyboardShortcuts();
    
    // Auto-show features panel briefly
    setTimeout(() => {
        toggleFeaturesPanel();
        setTimeout(() => toggleFeaturesPanel(), 3000);
    }, 2000);
}

// Features Panel
function toggleFeaturesPanel() {
    const panel = document.getElementById('featuresPanel');
    featuresOpen = !featuresOpen;
    panel.classList.toggle('open', featuresOpen);
    
    if (soundEnabled) playSound('click');
}

// Theme Switcher
function changeTheme(themeName) {
    const theme = themes[themeName];
    document.body.className = `theme-${themeName}`;
    document.body.style.background = theme.bg;
    
    if (scene) {
        cubes.forEach(cube => {
            cube.material.color.setHex(parseInt(theme.primary.replace('#', '0x')));
        });
        spheres.forEach(sphere => {
            sphere.material.color.setHex(parseInt(theme.secondary.replace('#', '0x')));
        });
    }
    
    showNotification(`Theme changed to ${themeName}`, 'success');
    if (soundEnabled) playSound('theme');
}

// Voice Commands
function setupVoiceRecognition() {
    if ('webkitSpeechRecognition' in window) {
        recognition = new webkitSpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = false;
        recognition.lang = 'en-US';
        
        recognition.onresult = function(event) {
            const command = event.results[event.results.length - 1][0].transcript.toLowerCase();
            handleVoiceCommand(command);
        };
    }
}

function toggleVoiceCommands() {
    const btn = document.getElementById('voiceBtn');
    const indicator = document.getElementById('voiceIndicator');
    
    if (!recognition) {
        showNotification('Voice recognition not supported', 'error');
        return;
    }
    
    voiceEnabled = !voiceEnabled;
    btn.classList.toggle('active', voiceEnabled);
    
    if (voiceEnabled) {
        recognition.start();
        indicator.classList.add('active');
        showNotification('Voice commands enabled', 'success');
        setTimeout(() => indicator.classList.remove('active'), 3000);
    } else {
        recognition.stop();
        indicator.classList.remove('active');
        showNotification('Voice commands disabled', 'info');
    }
    
    if (soundEnabled) playSound('voice');
}

function handleVoiceCommand(command) {
    console.log('Voice command:', command);
    
    if (command.includes('login') || command.includes('sign in')) {
        showLogin();
        addAIMessage('Opening login form');
    } else if (command.includes('demo')) {
        demoLogin();
        addAIMessage('Starting demo login');
    } else if (command.includes('theme')) {
        if (command.includes('sunset')) changeTheme('sunset');
        else if (command.includes('forest')) changeTheme('forest');
        else if (command.includes('royal')) changeTheme('royal');
        else if (command.includes('neon')) changeTheme('neon');
        else changeTheme('default');
    } else if (command.includes('record')) {
        toggleRecording();
    } else if (command.includes('help')) {
        toggleAIAssistant();
        addAIMessage('Here are some voice commands you can use: "Show login", "Demo login", "Change theme to [sunset/forest/royal/neon]", "Start recording", "Reset view"');
    } else if (command.includes('reset')) {
        resetView();
    }
}

// Biometric Login
function enableBiometric() {
    const overlay = document.getElementById('biometricOverlay');
    const progress = document.getElementById('scanProgress');
    
    overlay.classList.add('active');
    if (soundEnabled) playSound('biometric');
    
    let progressValue = 0;
    const scanInterval = setInterval(() => {
        progressValue += Math.random() * 15;
        progress.style.width = Math.min(progressValue, 100) + '%';
        
        if (progressValue >= 100) {
            clearInterval(scanInterval);
            setTimeout(() => {
                overlay.classList.remove('active');
                showSuccessMessage();
                hideLogin();
                showNotification('Biometric authentication successful!', 'success');
            }, 500);
        }
    }, 100);
}

// Particle Effects
function toggleParticles() {
    const btn = document.getElementById('particleBtn');
    particlesEnabled = !particlesEnabled;
    btn.classList.toggle('active', particlesEnabled);
    
    if (particlesEnabled) {
        addAdvancedParticles();
        showNotification('Particle effects enabled', 'success');
    } else {
        removeParticles();
        showNotification('Particle effects disabled', 'info');
    }
    
    if (soundEnabled) playSound('particles');
}

function addAdvancedParticles() {
    const particleCount = 200;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    
    for (let i = 0; i < particleCount; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 100;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 100;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 100;
        
        colors[i * 3] = Math.random();
        colors[i * 3 + 1] = Math.random();
        colors[i * 3 + 2] = Math.random();
    }
    
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    
    const material = new THREE.PointsMaterial({
        size: 2,
        vertexColors: true,
        transparent: true,
        opacity: 0.8
    });
    
    window.advancedParticles = new THREE.Points(geometry, material);
    scene.add(window.advancedParticles);
}

function removeParticles() {
    if (window.advancedParticles) {
        scene.remove(window.advancedParticles);
        window.advancedParticles = null;
    }
}

// Sound Effects
function setupAudioContext() {
    try {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) {
        console.log('Audio not supported');
    }
}

function preloadSoundEffects() {
    soundEffects = {
        click: { frequency: 800, duration: 0.1 },
        success: { frequency: 600, duration: 0.3 },
        error: { frequency: 300, duration: 0.3 },
        theme: { frequency: 1000, duration: 0.2 },
        voice: { frequency: 1200, duration: 0.2 },
        biometric: { frequency: 900, duration: 0.5 },
        particles: { frequency: 1500, duration: 0.1 }
    };
}

function toggleSound() {
    const btn = document.getElementById('soundBtn');
    soundEnabled = !soundEnabled;
    btn.classList.toggle('active', soundEnabled);
    
    if (soundEnabled) {
        showNotification('Sound effects enabled', 'success');
        playSound('success');
    } else {
        showNotification('Sound effects disabled', 'info');
    }
}

function playSound(type) {
    if (!soundEnabled || !audioContext || !soundEffects[type]) return;
    
    const sound = soundEffects[type];
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.setValueAtTime(sound.frequency, audioContext.currentTime);
    gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + sound.duration);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + sound.duration);
}

// Screen Recording
function toggleRecording() {
    if (!recording) {
        startRecording();
    } else {
        stopRecording();
    }
}

async function startRecording() {
    try {
        const stream = await navigator.mediaDevices.getDisplayMedia({
            video: { mediaSource: 'screen' }
        });
        
        mediaRecorder = new MediaRecorder(stream);
        recordedChunks = [];
        
        mediaRecorder.ondataavailable = function(event) {
            if (event.data.size > 0) {
                recordedChunks.push(event.data);
            }
        };
        
        mediaRecorder.onstop = function() {
            const blob = new Blob(recordedChunks, { type: 'video/webm' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = '3d-showcase-recording.webm';
            a.click();
            showNotification('Recording saved!', 'success');
        };
        
        mediaRecorder.start();
        recording = true;
        
        const btn = document.getElementById('recordBtn');
        btn.classList.add('active');
        btn.innerHTML = '<i class="fas fa-stop"></i> Stop Recording';
        
        showNotification('Recording started', 'success');
        if (soundEnabled) playSound('success');
        
    } catch (err) {
        showNotification('Recording not supported', 'error');
    }
}

function stopRecording() {
    if (mediaRecorder && recording) {
        mediaRecorder.stop();
        recording = false;
        
        const btn = document.getElementById('recordBtn');
        btn.classList.remove('active');
        btn.innerHTML = '<i class="fas fa-video"></i> Record Session';
    }
}

// AI Assistant
function toggleAIAssistant() {
    const assistant = document.getElementById('aiAssistant');
    aiOpen = !aiOpen;
    assistant.classList.toggle('open', aiOpen);
    
    if (aiOpen) {
        addAIMessage("Hello! I'm your AI assistant. I can help you with voice commands, themes, and features. What would you like to know?");
    }
    
    if (soundEnabled) playSound('click');
}

function addAIMessage(text, isUser = false) {
    const messages = document.getElementById('aiMessages');
    const message = document.createElement('div');
    message.className = `ai-message ${isUser ? 'user' : ''}`;
    message.innerHTML = `
        <i class="fas ${isUser ? 'fa-user' : 'fa-robot'}"></i>
        <p>${text}</p>
    `;
    messages.appendChild(message);
    messages.scrollTop = messages.scrollHeight;
}

function handleAIInput(event) {
    if (event.key === 'Enter') {
        sendAIMessage();
    }
}

function sendAIMessage() {
    const input = document.getElementById('aiInput');
    const text = input.value.trim();
    if (!text) return;
    
    addAIMessage(text, true);
    input.value = '';
    
    setTimeout(() => {
        let response = getAIResponse(text.toLowerCase());
        addAIMessage(response);
    }, 500);
}

function getAIResponse(input) {
    if (input.includes('theme')) {
        return "You can change themes using the dropdown in the features panel, or say 'change theme to sunset/forest/royal/neon'";
    } else if (input.includes('voice')) {
        return "Voice commands are available! Try saying 'show login', 'demo login', 'change theme', or 'help' for more options.";
    } else if (input.includes('record')) {
        return "Click the 'Record Session' button to capture your 3D experience. Your browser will ask for permission to record your screen.";
    } else if (input.includes('biometric')) {
        return "Try the biometric login for a futuristic authentication experience! It simulates fingerprint scanning.";
    } else if (input.includes('help')) {
        return "Here's what I can help with: Theme switching, Voice commands, Screen recording, Biometric login, Particle effects, Sound controls";
    } else {
        return "I'm here to help! Ask me about themes, voice commands, recording, or any other features. Type 'help' for a full list.";
    }
}

// Premium Mode
function enablePremiumMode() {
    showNotification('Premium features activated!', 'success');
    
    changeTheme('royal');
    if (!particlesEnabled) toggleParticles();
    if (!soundEnabled) toggleSound();
    
    createPremiumExplosion();
    addAIMessage("Premium mode activated! You now have access to enhanced particle effects, priority voice commands, and exclusive themes.");
}

function createPremiumExplosion() {
    const geometry = new THREE.SphereGeometry(0.1, 8, 8);
    const material = new THREE.MeshBasicMaterial({ color: 0xffd700 });
    
    for (let i = 0; i < 50; i++) {
        const particle = new THREE.Mesh(geometry, material);
        particle.position.set(0, 0, 0);
        scene.add(particle);
        
        const direction = new THREE.Vector3(
            (Math.random() - 0.5) * 2,
            (Math.random() - 0.5) * 2,
            (Math.random() - 0.5) * 2
        ).normalize();
        
        particle.userData = { direction, speed: Math.random() * 0.5 + 0.1 };
        
        setTimeout(() => {
            scene.remove(particle);
        }, 2000);
    }
}

// Share Experience
function shareExperience() {
    if (navigator.share) {
        navigator.share({
            title: '3D Showcase Experience',
            text: 'Check out this amazing 3D login showcase with advanced features!',
            url: window.location.href
        });
    } else {
        navigator.clipboard.writeText(window.location.href);
        showNotification('Link copied to clipboard!', 'success');
    }
    
    if (soundEnabled) playSound('success');
}

// Session Timer
function startSessionTimer() {
    setInterval(() => {
        const elapsed = Date.now() - sessionStartTime;
        const minutes = Math.floor(elapsed / 60000);
        const seconds = Math.floor((elapsed % 60000) / 1000);
        const timeElement = document.getElementById('sessionTime');
        if (timeElement) {
            timeElement.textContent = 
                `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        }
    }, 1000);
}

// FPS Counter
function setupFPSCounter() {
    setInterval(() => {
        const fps = Math.round(frameCount / ((Date.now() - lastFPSUpdate) / 1000));
        const fpsElement = document.getElementById('fpsCounter');
        if (fpsElement) {
            fpsElement.textContent = fps || 60;
        }
        frameCount = 0;
        lastFPSUpdate = Date.now();
    }, 1000);
}

// Mouse Interaction
function setupMouseInteraction() {
    const mouse = new THREE.Vector2();
    const raycaster = new THREE.Raycaster();
    
    document.addEventListener('mousemove', (event) => {
        if (loginVisible) return;
        
        mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
        mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
        
        camera.position.x += (mouse.x * 2 - camera.position.x) * 0.05;
        camera.position.y += (mouse.y * 2 - camera.position.y) * 0.05;
    });
    
    document.addEventListener('click', (event) => {
        if (loginVisible) return;
        
        mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
        mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
        
        raycaster.setFromCamera(mouse, camera);
        
        const intersects = raycaster.intersectObjects([...cubes, ...spheres]);
        
        if (intersects.length > 0) {
            const object = intersects[0].object;
            
            const originalScale = { x: object.scale.x, y: object.scale.y, z: object.scale.z };
            object.scale.set(1.2, 1.2, 1.2);
            
            setTimeout(() => {
                object.scale.set(originalScale.x, originalScale.y, originalScale.z);
            }, 200);
            
            const originalColor = object.material.color.getHex();
            object.material.color.setHex(0xff6b6b);
            
            setTimeout(() => {
                object.material.color.setHex(originalColor);
            }, 500);
            
            if (soundEnabled) playSound('click');
        }
    });
}

// Keyboard Shortcuts
function setupKeyboardShortcuts() {
    document.addEventListener('keydown', (event) => {
        switch (event.key) {
            case 'Escape':
                if (loginVisible) {
                    hideLogin();
                } else {
                    showLogin();
                }
                break;
            case ' ':
                event.preventDefault();
                toggleAnimation();
                break;
            case 'r':
            case 'R':
                resetView();
                break;
        }
    });
}

// Environment Effects
function addEnvironmentEffects() {
    const starGeometry = new THREE.BufferGeometry();
    const starMaterial = new THREE.PointsMaterial({ color: 0xffffff, size: 0.1 });
    
    const starVertices = [];
    for (let i = 0; i < 1000; i++) {
        const x = (Math.random() - 0.5) * 200;
        const y = (Math.random() - 0.5) * 200;
        const z = (Math.random() - 0.5) * 200;
        starVertices.push(x, y, z);
    }
    
    starGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starVertices, 3));
    const stars = new THREE.Points(starGeometry, starMaterial);
    scene.add(stars);
    
    return stars;
}

// Notification System
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <i class="fas ${getNotificationIcon(type)}"></i>
        <span>${message}</span>
    `;
    
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: rgba(255, 255, 255, 0.1);
        backdrop-filter: blur(20px);
        border: 1px solid rgba(255, 255, 255, 0.2);
        border-radius: 12px;
        padding: 16px 20px;
        color: white;
        font-size: 14px;
        z-index: 3000;
        transform: translateX(100%);
        transition: transform 0.3s ease;
        display: flex;
        align-items: center;
        gap: 8px;
        max-width: 300px;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    setTimeout(() => {
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

function getNotificationIcon(type) {
    switch (type) {
        case 'success': return 'fa-check-circle';
        case 'error': return 'fa-exclamation-circle';
        case 'warning': return 'fa-exclamation-triangle';
        default: return 'fa-info-circle';
    }
}
