// Freelancer Portfolio Website - JavaScript

// Global variables
let scene, camera, renderer, animationId;
let cubes = [];
let spheres = [];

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
    setupMobileControls();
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

    // Update camera controls if available
    if (window.updateCameraPosition) {
        window.updateCameraPosition();
    }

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

    camera.position.x += (Math.sin(Date.now() * 0.0005) - camera.position.x) * 0.02;
    renderer.render(scene, camera);
}

function setupMobileControls() {
    // Mouse and touch controls
    let mouseX = 0, mouseY = 0;
    let targetX = 0, targetY = 0;
    let touchX = 0, touchY = 0;
    let isTouching = false;
    
    // Mouse events
    document.addEventListener('mousemove', (event) => {
        if (!isTouching) {
            mouseX = (event.clientX - window.innerWidth / 2) / 100;
            mouseY = (event.clientY - window.innerHeight / 2) / 100;
        }
    });
    
    // Touch events for mobile
    document.addEventListener('touchstart', (event) => {
        if (event.touches.length === 1) {
            isTouching = true;
            touchX = (event.touches[0].clientX - window.innerWidth / 2) / 100;
            touchY = (event.touches[0].clientY - window.innerHeight / 2) / 100;
        }
    }, { passive: true });
    
    document.addEventListener('touchmove', (event) => {
        if (event.touches.length === 1 && isTouching) {
            touchX = (event.touches[0].clientX - window.innerWidth / 2) / 100;
            touchY = (event.touches[0].clientY - window.innerHeight / 2) / 100;
        }
    }, { passive: true });
    
    document.addEventListener('touchend', () => {
        isTouching = false;
    }, { passive: true });
    
    // Update camera function
    function updateCameraPosition() {
        if (camera) {
            if (isTouching) {
                targetX = touchX * 0.5; // Reduce sensitivity for touch
                targetY = touchY * 0.5;
            } else {
                targetX = mouseX * 0.3; // Reduce sensitivity for mouse
                targetY = mouseY * 0.3;
            }
            
            camera.position.x += (targetX - camera.position.x) * 0.05;
            camera.position.y += (-targetY - camera.position.y) * 0.05;
            camera.lookAt(scene.position);
        }
    }
    
    // Add to global scope for animation loop
    window.updateCameraPosition = updateCameraPosition;
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    
    // Optimize for mobile devices
    if (window.innerWidth <= 768) {
        // Reduce rendering quality on mobile for better performance
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
        
        // Reduce number of objects for mobile
        cubes.forEach(cube => {
            cube.material.wireframe = true; // Use wireframe for better performance
        });
        spheres.forEach(sphere => {
            sphere.material.wireframe = true;
        });
    } else {
        renderer.setPixelRatio(window.devicePixelRatio);
        
        // Full quality for desktop
        cubes.forEach(cube => {
            cube.material.wireframe = false;
        });
        spheres.forEach(sphere => {
            sphere.material.wireframe = false;
        });
    }
}

// Contact Form Functions
function setupContactForm() {
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            handleContactSubmit();
        });
    }
}

async function handleContactSubmit() {
    const fullName = document.getElementById('fullName');
    const email = document.getElementById('clientEmail');
    const projectType = document.getElementById('projectType');
    const description = document.getElementById('projectDescription');
    const budget = document.getElementById('budget');
    const timeline = document.getElementById('timeline');
    
    if (!fullName || !email || !projectType || !description || !budget || !timeline) {
        showNotification('Please fill in all required fields', 'error');
        return;
    }
    
    if (!fullName.value || !email.value || !projectType.value || !description.value || !budget.value || !timeline.value) {
        showNotification('Please fill in all required fields', 'error');
        return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.value)) {
        showNotification('Please enter a valid email address', 'error');
        return;
    }
    
    // Show direct contact options
    showDirectContactOptions({
        fullName: fullName.value,
        clientEmail: email.value,
        projectType: projectType.value,
        projectDescription: description.value,
        budget: budget.value,
        timeline: timeline.value
    });
}

function showDirectContactOptions(formData) {
    // Create modal for contact options
    const modal = document.createElement('div');
    modal.className = 'contact-options-modal';
    modal.innerHTML = `
        <div class="contact-options-content">
            <h3>🚀 Send Your Message Directly</h3>
            <p>Choose how you'd like to send your message:</p>
            
            <div class="contact-options-grid">
                <button class="contact-option-btn whatsapp-btn" onclick="sendViaWhatsApp(${JSON.stringify(formData).replace(/"/g, '&quot;')})">
                    <i class="fab fa-whatsapp"></i>
                    <span>Send via WhatsApp</span>
                    <small>Instant messaging</small>
                </button>
                
                <button class="contact-option-btn email-btn" onclick="sendViaEmail(${JSON.stringify(formData).replace(/"/g, '&quot;')})">
                    <i class="fas fa-envelope"></i>
                    <span>Send via Email</span>
                    <small>Professional email</small>
                </button>
                
                <button class="contact-option-btn backend-btn" onclick="sendViaBackend(${JSON.stringify(formData).replace(/"/g, '&quot;')})">
                    <i class="fas fa-database"></i>
                    <span>Store in Database</span>
                    <small>I'll contact you soon</small>
                </button>
            </div>
            
            <button class="close-modal-btn" onclick="closeContactModal()">
                <i class="fas fa-times"></i> Close
            </button>
        </div>
    `;
    
    // Add modal styles
    const modalStyles = `
        <style>
        .contact-options-modal {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.8);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 10000;
            animation: fadeIn 0.3s ease;
        }
        
        .contact-options-content {
            background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
            padding: 40px;
            border-radius: 20px;
            max-width: 500px;
            width: 90%;
            text-align: center;
            border: 1px solid rgba(100, 255, 218, 0.3);
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
        }
        
        .contact-options-content h3 {
            color: #64ffda;
            margin-bottom: 15px;
            font-size: 1.5rem;
        }
        
        .contact-options-content p {
            color: #bb86fc;
            margin-bottom: 30px;
        }
        
        .contact-options-grid {
            display: grid;
            gap: 15px;
            margin-bottom: 30px;
        }
        
        .contact-option-btn {
            background: linear-gradient(135deg, rgba(100, 255, 218, 0.1), rgba(187, 134, 252, 0.1));
            border: 2px solid rgba(100, 255, 218, 0.3);
            padding: 20px;
            border-radius: 15px;
            color: white;
            cursor: pointer;
            transition: all 0.3s ease;
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 8px;
        }
        
        .contact-option-btn:hover {
            transform: translateY(-5px);
            border-color: #64ffda;
            box-shadow: 0 10px 30px rgba(100, 255, 218, 0.3);
        }
        
        .contact-option-btn i {
            font-size: 2rem;
            margin-bottom: 5px;
        }
        
        .whatsapp-btn:hover {
            border-color: #25d366;
            box-shadow: 0 10px 30px rgba(37, 211, 102, 0.3);
        }
        
        .whatsapp-btn i {
            color: #25d366;
        }
        
        .email-btn:hover {
            border-color: #ea4335;
            box-shadow: 0 10px 30px rgba(234, 67, 53, 0.3);
        }
        
        .email-btn i {
            color: #ea4335;
        }
        
        .backend-btn:hover {
            border-color: #64ffda;
            box-shadow: 0 10px 30px rgba(100, 255, 218, 0.3);
        }
        
        .backend-btn i {
            color: #64ffda;
        }
        
        .contact-option-btn span {
            font-weight: bold;
            font-size: 1.1rem;
        }
        
        .contact-option-btn small {
            color: #aaa;
            font-size: 0.9rem;
        }
        
        .close-modal-btn {
            background: rgba(255, 71, 87, 0.2);
            border: 1px solid #ff4757;
            color: #ff4757;
            padding: 10px 20px;
            border-radius: 10px;
            cursor: pointer;
            transition: all 0.3s ease;
        }
        
        .close-modal-btn:hover {
            background: rgba(255, 71, 87, 0.3);
            transform: translateY(-2px);
        }
        
        @keyframes fadeIn {
            from { opacity: 0; transform: scale(0.9); }
            to { opacity: 1; transform: scale(1); }
        }
        
        @media (max-width: 768px) {
            .contact-options-content {
                padding: 30px 20px;
                margin: 20px;
            }
            
            .contact-option-btn {
                padding: 15px;
            }
        }
        </style>
    `;
    
    document.head.insertAdjacentHTML('beforeend', modalStyles);
    document.body.appendChild(modal);
}

function sendViaWhatsApp(formData) {
    const message = `🚀 *New Project Inquiry*

👤 *Name:* ${formData.fullName}
📧 *Email:* ${formData.clientEmail}
🏗️ *Project Type:* ${formData.projectType}
💰 *Budget:* ${formData.budget}
⏰ *Timeline:* ${formData.timeline}

📝 *Project Description:*
${formData.projectDescription}

---
Sent from Kamran's Portfolio Website`;

    const whatsappNumber = "+923159800090"; // Replace with your WhatsApp number
    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodedMessage}`;
    
    window.open(whatsappUrl, '_blank');
    closeContactModal();
    showNotification('Opening WhatsApp... Your message is ready to send!', 'success');
}

function sendViaEmail(formData) {
    const subject = `New Project Inquiry: ${formData.projectType} - ${formData.fullName}`;
    const body = `Hello Kamran,

I'm interested in discussing a project with you.

PROJECT DETAILS:
• Name: ${formData.fullName}
• Email: ${formData.clientEmail}
• Project Type: ${formData.projectType}
• Budget: ${formData.budget}
• Timeline: ${formData.timeline}

PROJECT DESCRIPTION:
${formData.projectDescription}

I look forward to hearing from you soon!

Best regards,
${formData.fullName}

---
Sent from your portfolio website`;

    const mailtoUrl = `mailto:kamransaeed5628@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    
    window.open(mailtoUrl, '_blank');
    closeContactModal();
    showNotification('Opening your email client... Your message is ready to send!', 'success');
}

async function sendViaBackend(formData) {
    const submitBtn = document.querySelector('.contact-btn');
    if (submitBtn) {
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
        submitBtn.disabled = true;
    }
    
    try {
        const response = await fetch('/api/contact', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(formData)
        });

        const result = await response.json();

        if (response.ok) {
            closeContactModal();
            showSuccessMessage();
            document.getElementById('contactForm').reset();
            showNotification('Message stored successfully! I\'ll get back to you within 24 hours.', 'success');
            console.log('Contact submitted with ID:', result.id);
        } else {
            throw new Error(result.error || 'Failed to send message');
        }

    } catch (error) {
        console.error('Error submitting contact form:', error);
        showNotification('Failed to store message. Please try WhatsApp or Email directly.', 'error');
    } finally {
        if (submitBtn) {
            submitBtn.innerHTML = '<i class="fas fa-paper-plane"></i> Send Message';
            submitBtn.disabled = false;
        }
    }
}

function closeContactModal() {
    const modal = document.querySelector('.contact-options-modal');
    if (modal) {
        modal.remove();
    }
}

// Navigation and Scrolling Functions
function toggleMobileMenu() {
    const navLinks = document.querySelector('.nav-links');
    const navToggle = document.querySelector('.nav-toggle');
    
    if (navLinks) {
        navLinks.classList.toggle('mobile-open');
        
        // Update hamburger icon
        if (navToggle) {
            const icon = navToggle.querySelector('i');
            if (icon) {
                if (navLinks.classList.contains('mobile-open')) {
                    icon.className = 'fas fa-times';
                } else {
                    icon.className = 'fas fa-bars';
                }
            }
        }
    }
}

// Close mobile menu when clicking on a link
function closeMobileMenu() {
    const navLinks = document.querySelector('.nav-links');
    const navToggle = document.querySelector('.nav-toggle');
    
    if (navLinks && navLinks.classList.contains('mobile-open')) {
        navLinks.classList.remove('mobile-open');
        
        // Reset hamburger icon
        if (navToggle) {
            const icon = navToggle.querySelector('i');
            if (icon) {
                icon.className = 'fas fa-bars';
            }
        }
    }
}

// Close mobile menu when clicking outside
document.addEventListener('click', function(event) {
    const navLinks = document.querySelector('.nav-links');
    const navToggle = document.querySelector('.nav-toggle');
    const mainNav = document.querySelector('.main-nav');
    
    if (navLinks && navLinks.classList.contains('mobile-open')) {
        if (!mainNav.contains(event.target)) {
            closeMobileMenu();
        }
    }
});

// Enhanced scroll to section for mobile
function scrollToSection(sectionId) {
    const element = document.getElementById(sectionId);
    if (element) {
        // Close mobile menu first
        closeMobileMenu();
        
        // Scroll to section
        setTimeout(() => {
            element.scrollIntoView({ 
                behavior: 'smooth',
                block: 'start'
            });
        }, 300);
    }
}

function setupScrollEffects() {
    // Parallax effect for hero section
    window.addEventListener('scroll', () => {
        const scrolled = window.pageYOffset;
        const heroOverlay = document.getElementById('heroOverlay');
        
        if (heroOverlay) {
            heroOverlay.style.transform = `translateY(${scrolled * 0.5}px)`;
        }
        
        // Update navigation background
        const nav = document.querySelector('.main-nav');
        if (nav) {
            if (scrolled > 100) {
                nav.style.background = 'rgba(15, 15, 35, 0.95)';
            } else {
                nav.style.background = 'rgba(255, 255, 255, 0.05)';
            }
        }
    });
    
    // Intersection Observer for animations
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);
    
    // Observe all sections
    document.querySelectorAll('.content-section').forEach(section => {
        section.style.opacity = '0';
        section.style.transform = 'translateY(50px)';
        section.style.transition = 'all 0.6s ease';
        observer.observe(section);
    });
}

// Floating Labels
function setupFloatingLabels() {
    const inputs = document.querySelectorAll('.input-group input, .input-group textarea');
    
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

// Control Functions
function setupControls() {
    window.scrollToSection = scrollToSection;
    window.toggleMobileMenu = toggleMobileMenu;
    window.handleContactSubmit = handleContactSubmit;
    window.toggleAnimation = toggleAnimation;
    window.resetView = resetView;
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
    if (successMessage) {
        successMessage.classList.add('show');
        
        setTimeout(() => {
            successMessage.classList.remove('show');
        }, 3000);
    }
}

// Advanced Features (Simplified for freelancer site)
function initializeAdvancedFeatures() {
    setupAudioContext();
    setupVoiceRecognition();
    startSessionTimer();
    setupFPSCounter();
    preloadSoundEffects();
    setupMouseInteraction();
    setupKeyboardShortcuts();
}

// Features Panel
function toggleFeaturesPanel() {
    const panel = document.getElementById('featuresPanel');
    if (panel) {
        featuresOpen = !featuresOpen;
        panel.classList.toggle('open', featuresOpen);
        
        if (soundEnabled) playSound('click');
    }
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
    if (btn) btn.classList.toggle('active', voiceEnabled);
    
    if (voiceEnabled) {
        recognition.start();
        if (indicator) indicator.classList.add('active');
        showNotification('Voice commands enabled', 'success');
        setTimeout(() => {
            if (indicator) indicator.classList.remove('active');
        }, 3000);
    } else {
        recognition.stop();
        if (indicator) indicator.classList.remove('active');
        showNotification('Voice commands disabled', 'info');
    }
    
    if (soundEnabled) playSound('voice');
}

function handleVoiceCommand(command) {
    console.log('Voice command:', command);
    
    if (command.includes('contact')) {
        scrollToSection('contact');
        addAIMessage('Scrolling to contact section');
    } else if (command.includes('portfolio')) {
        scrollToSection('portfolio');
        addAIMessage('Showing portfolio');
    } else if (command.includes('services')) {
        scrollToSection('services');
        addAIMessage('Displaying services');
    } else if (command.includes('about')) {
        scrollToSection('about');
        addAIMessage('About section opened');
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
        addAIMessage('Here are some voice commands: "Show contact", "Portfolio", "Services", "About", "Change theme to [theme]", "Start recording"');
    } else if (command.includes('reset')) {
        resetView();
    }
}

// Simplified implementations for other features
function enableBiometric() {
    showNotification('Biometric authentication is a demo feature', 'info');
}

function toggleParticles() {
    const btn = document.getElementById('particleBtn');
    particlesEnabled = !particlesEnabled;
    if (btn) btn.classList.toggle('active', particlesEnabled);
    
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
    if (btn) btn.classList.toggle('active', soundEnabled);
    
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

// Screen Recording (simplified)
function toggleRecording() {
    showNotification('Screen recording is a demo feature', 'info');
}

// AI Assistant (simplified)
function toggleAIAssistant() {
    const assistant = document.getElementById('aiAssistant');
    if (assistant) {
        aiOpen = !aiOpen;
        assistant.classList.toggle('open', aiOpen);
        
        if (aiOpen) {
            addAIMessage("Hi! I'm Kamran's AI assistant 🤖 Ask me about:\n• Services & Pricing 💰\n• Portfolio Examples 💼\n• How to hire me 📞\n• Technologies I use ⚡\n\nOr try voice commands like 'show services' or 'contact info'!");
        }
        
        if (soundEnabled) playSound('click');
    }
}

function addAIMessage(text, isUser = false) {
    const messages = document.getElementById('aiMessages');
    if (!messages) return;
    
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
    if (!input) return;
    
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
    // Greetings
    if (input.includes('hi') || input.includes('hello') || input.includes('hey')) {
        return "Hi there! 👋 I'm Kamran, a creative developer specializing in 3D web experiences. How can I help you with your project today?";
    }
    
    // Services and pricing
    else if (input.includes('service') || input.includes('what do you do') || input.includes('offerings')) {
        return "I offer:\n🎯 3D Web Development (starting at $1,500)\n💻 Web Applications with React/Next.js (starting at $2,000)\n🎨 UI/UX Design (starting at $800)\n⚡ Performance Optimization (starting at $500)\n\nAll with 98% client satisfaction!";
    }
    
    else if (input.includes('price') || input.includes('cost') || input.includes('budget')) {
        return "My pricing is flexible based on project complexity:\n💰 Small projects: $500-$1,500\n💰 Medium projects: $1,500-$5,000\n💰 Large projects: $5,000-$25,000+\n\nI offer free consultations to discuss your specific needs!";
    }
    
    // Contact and hiring
    else if (input.includes('contact') || input.includes('hire') || input.includes('email')) {
        return "Ready to start your project? Contact me:\n📧 Email: kamrannizamani77@gmail.com\n📱 WhatsApp: +923158229679\n📍 Location: Khairpur Mirs, Pakistan\n\nI typically respond within 2-4 hours!";
    }
    
    // Portfolio and work
    else if (input.includes('portfolio') || input.includes('work') || input.includes('project') || input.includes('example')) {
        return "I've completed 150+ projects including:\n🛒 3D E-commerce platforms with AR viewers\n🎮 Gaming dashboards with real-time stats\n📊 Interactive data visualization tools\n🌐 Modern responsive websites\n\nCheck the portfolio section for details!";
    }
    
    // Skills and experience
    else if (input.includes('skill') || input.includes('experience') || input.includes('technology')) {
        return "I specialize in:\n⚡ JavaScript, Three.js, WebGL\n⚛️ React, Next.js, Node.js\n🎨 Modern UI/UX with glassmorphism\n📱 Mobile-first responsive design\n\n5+ years experience serving clients globally!";
    }
    
    // Timeline and process
    else if (input.includes('timeline') || input.includes('how long') || input.includes('process')) {
        return "Project timelines vary:\n⚡ Simple sites: 1-2 weeks\n🚀 Medium projects: 1 month\n🌟 Complex apps: 2-3 months\n\nI follow agile development with regular updates and client feedback!";
    }
    
    // Location and availability
    else if (input.includes('location') || input.includes('available') || input.includes('time zone')) {
        return "I'm based in Khairpur Mirs, Pakistan 🇵🇰 but work with clients worldwide. I'm available 6 days a week and adapt to different time zones for smooth communication!";
    }
    
    // WhatsApp specific
    else if (input.includes('whatsapp') || input.includes('chat')) {
        return "Let's chat on WhatsApp! 💬\nClick the WhatsApp button or message me at +923158229679\n\nI'm usually online and respond quickly!";
    }
    
    // Help and navigation
    else if (input.includes('help') || input.includes('navigate') || input.includes('website')) {
        return "I can help you navigate my portfolio:\n🏠 Home - Overview and intro\n👨‍💻 About - My background and skills\n⚙️ Services - What I offer\n💼 Portfolio - My work examples\n📞 Contact - Get in touch\n\nJust ask about any section!";
    }
    
    // Default response
    else {
        return "I'm here to help! 🤖 Ask me about:\n• My services and pricing\n• Portfolio examples\n• How to hire me\n• Project timelines\n• Technologies I use\n\nOr just say 'hi' - I'd love to chat about your project!";
    }
}

// Premium Mode (simplified)
function enablePremiumMode() {
    showNotification('Premium features demo activated!', 'success');
    changeTheme('royal');
    if (!particlesEnabled) toggleParticles();
    if (!soundEnabled) toggleSound();
}

// Share Experience
function shareExperience() {
    if (navigator.share) {
        navigator.share({
            title: 'Kamran - Creative Developer Portfolio',
            text: 'Check out this amazing freelancer portfolio with 3D effects!',
            url: window.location.href
        });
    } else {
        navigator.clipboard.writeText(window.location.href);
        showNotification('Portfolio link copied to clipboard!', 'success');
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
        mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
        mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
        
        camera.position.x += (mouse.x * 2 - camera.position.x) * 0.05;
        camera.position.y += (mouse.y * 2 - camera.position.y) * 0.05;
    });
    
    document.addEventListener('click', (event) => {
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
            
            if (soundEnabled) playSound('click');
        }
    });
}

// Keyboard Shortcuts
function setupKeyboardShortcuts() {
    document.addEventListener('keydown', (event) => {
        switch (event.key) {
            case ' ':
                event.preventDefault();
                toggleAnimation();
                break;
            case 'r':
            case 'R':
                resetView();
                break;
            case 'c':
            case 'C':
                scrollToSection('contact');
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
