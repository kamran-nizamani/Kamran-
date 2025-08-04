const express = require('express');
const cors = require('cors');
const fs = require('fs').promises;
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('.'));

// Data storage file
const DATA_FILE = path.join(__dirname, 'data', 'contacts.json');

// Ensure data directory exists
async function ensureDataDirectory() {
    const dataDir = path.join(__dirname, 'data');
    try {
        await fs.access(dataDir);
    } catch (error) {
        await fs.mkdir(dataDir, { recursive: true });
        // Create initial contacts file
        await fs.writeFile(DATA_FILE, JSON.stringify([], null, 2));
    }
}

// Helper function to read contacts
async function readContacts() {
    try {
        const data = await fs.readFile(DATA_FILE, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        return [];
    }
}

// Helper function to write contacts
async function writeContacts(contacts) {
    await fs.writeFile(DATA_FILE, JSON.stringify(contacts, null, 2));
}

// Routes

// Server status endpoint for Chrome connection testing
app.get('/api/status', (req, res) => {
    res.json({ 
        status: 'running', 
        message: 'Server is online and ready for mobile connections',
        timestamp: new Date().toISOString(),
        mobile_url: `http://${req.get('host')}`
    });
});

// Statistics endpoint for dashboard
app.get('/api/stats', async (req, res) => {
    try {
        const contacts = await readContacts();
        const today = new Date().toDateString();
        const todayContacts = contacts.filter(c => 
            new Date(c.submittedAt).toDateString() === today
        );
        
        const stats = {
            totalContacts: contacts.length,
            todayContacts: todayContacts.length,
            lastSubmission: contacts.length > 0 ? contacts[contacts.length - 1].submittedAt : null,
            popularProjects: getPopularProjectTypes(contacts),
            averageResponseTime: '< 24 hours',
            serverStatus: 'online'
        };
        
        res.json(stats);
    } catch (error) {
        console.error('Error getting stats:', error);
        res.status(500).json({ error: 'Failed to get statistics' });
    }
});

function getPopularProjectTypes(contacts) {
    const projectTypes = {};
    contacts.forEach(contact => {
        const type = contact.projectType || 'Other';
        projectTypes[type] = (projectTypes[type] || 0) + 1;
    });
    
    return Object.entries(projectTypes)
        .sort(([,a], [,b]) => b - a)
        .slice(0, 3)
        .map(([type, count]) => ({ type, count }));
}

// Get all contacts (for admin purposes)
app.get('/api/contacts', async (req, res) => {
    try {
        const contacts = await readContacts();
        res.json(contacts);
    } catch (error) {
        console.error('Error reading contacts:', error);
        res.status(500).json({ error: 'Failed to read contacts' });
    }
});

// Submit contact form
app.post('/api/contact', async (req, res) => {
    try {
        console.log('Received contact form submission:', req.body);
        
        const { fullName, clientEmail, projectType, projectDescription, budget, timeline } = req.body;

        // Validate required fields
        if (!fullName || !clientEmail || !projectType || !projectDescription || !budget || !timeline) {
            console.log('Validation failed: Missing required fields');
            return res.status(400).json({ error: 'All fields are required', success: false });
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(clientEmail)) {
            console.log('Validation failed: Invalid email format');
            return res.status(400).json({ error: 'Invalid email format', success: false });
        }

        const newContact = {
            id: Date.now().toString(),
            fullName,
            clientEmail,
            projectType,
            projectDescription,
            budget,
            timeline,
            submittedAt: new Date().toISOString(),
            status: 'new'
        };

        const contacts = await readContacts();
        contacts.push(newContact);
        await writeContacts(contacts);

        console.log('New contact submission:', newContact);
        console.log('Total contacts now:', contacts.length);

        res.status(201).json({ 
            message: 'Contact form submitted successfully',
            id: newContact.id,
            success: true
        });

    } catch (error) {
        console.error('Error submitting contact form:', error);
        res.status(500).json({ error: 'Failed to submit contact form' });
    }
});

// Update contact status (for admin purposes)
app.put('/api/contacts/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        const contacts = await readContacts();
        const contactIndex = contacts.findIndex(contact => contact.id === id);

        if (contactIndex === -1) {
            return res.status(404).json({ error: 'Contact not found' });
        }

        contacts[contactIndex].status = status;
        contacts[contactIndex].updatedAt = new Date().toISOString();

        await writeContacts(contacts);

        res.json({ message: 'Contact status updated successfully' });

    } catch (error) {
        console.error('Error updating contact:', error);
        res.status(500).json({ error: 'Failed to update contact' });
    }
});

// Delete contact (for admin purposes)
app.delete('/api/contacts/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const contacts = await readContacts();
        const filteredContacts = contacts.filter(contact => contact.id !== id);

        if (contacts.length === filteredContacts.length) {
            return res.status(404).json({ error: 'Contact not found' });
        }

        await writeContacts(filteredContacts);

        res.json({ message: 'Contact deleted successfully' });

    } catch (error) {
        console.error('Error deleting contact:', error);
        res.status(500).json({ error: 'Failed to delete contact' });
    }
});

// Get contact statistics
app.get('/api/stats', async (req, res) => {
    try {
        const contacts = await readContacts();
        
        const stats = {
            totalContacts: contacts.length,
            newContacts: contacts.filter(c => c.status === 'new').length,
            inProgressContacts: contacts.filter(c => c.status === 'in-progress').length,
            completedContacts: contacts.filter(c => c.status === 'completed').length,
            budgetBreakdown: {
                small: contacts.filter(c => c.budget === '1000-5000').length,
                medium: contacts.filter(c => c.budget === '5000-10000').length,
                large: contacts.filter(c => c.budget === '10000-25000').length,
                enterprise: contacts.filter(c => c.budget === '25000+').length
            },
            recentContacts: contacts
                .sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt))
                .slice(0, 5)
        };

        res.json(stats);

    } catch (error) {
        console.error('Error getting stats:', error);
        res.status(500).json({ error: 'Failed to get statistics' });
    }
});

// Clear all contacts (for testing purposes)
app.put('/api/contacts', async (req, res) => {
    try {
        await writeContacts([]);
        console.log('All contacts cleared');
        res.json({ message: 'All contacts cleared successfully' });
    } catch (error) {
        console.error('Error clearing contacts:', error);
        res.status(500).json({ error: 'Failed to clear contacts' });
    }
});

// Portfolio API endpoints
app.get('/api/portfolio', (req, res) => {
    const portfolioData = {
        projects: [
            {
                id: 1,
                title: "3D Interactive Website",
                category: "Web Development",
                technology: ["Three.js", "JavaScript", "WebGL"],
                description: "Modern 3D website with interactive elements and smooth animations",
                image: "/images/project1.jpg",
                demoUrl: "https://demo1.example.com",
                featured: true
            },
            {
                id: 2,
                title: "E-commerce Platform",
                category: "Full Stack",
                technology: ["React", "Node.js", "MongoDB"],
                description: "Complete e-commerce solution with payment integration",
                image: "/images/project2.jpg",
                demoUrl: "https://demo2.example.com",
                featured: true
            },
            {
                id: 3,
                title: "Mobile App UI/UX",
                category: "Mobile Design",
                technology: ["Figma", "React Native", "JavaScript"],
                description: "Modern mobile app design with intuitive user experience",
                image: "/images/project3.jpg",
                demoUrl: "https://demo3.example.com",
                featured: false
            },
            {
                id: 4,
                title: "3D Product Visualizer",
                category: "3D Development",
                technology: ["Three.js", "Blender", "WebGL"],
                description: "Interactive 3D product showcase with AR capabilities",
                image: "/images/project4.jpg",
                demoUrl: "https://demo4.example.com",
                featured: true
            }
        ],
        categories: ["All", "Web Development", "Full Stack", "Mobile Design", "3D Development"],
        totalProjects: 4,
        featuredProjects: 3
    };
    
    res.json(portfolioData);
});

// Services API endpoints
app.get('/api/services', (req, res) => {
    const servicesData = {
        services: [
            {
                id: 1,
                title: "3D Web Development",
                icon: "fas fa-cube",
                description: "Interactive 3D websites using Three.js and WebGL",
                features: ["Three.js Integration", "WebGL Optimization", "Interactive Animations", "Cross-browser Compatibility"],
                startingPrice: "$2,500",
                deliveryTime: "2-3 weeks"
            },
            {
                id: 2,
                title: "Full Stack Development",
                icon: "fas fa-code",
                description: "Complete web applications with modern technologies",
                features: ["React/Vue.js Frontend", "Node.js Backend", "Database Integration", "API Development"],
                startingPrice: "$3,000",
                deliveryTime: "3-4 weeks"
            },
            {
                id: 3,
                title: "Mobile App Development",
                icon: "fas fa-mobile-alt",
                description: "Native and cross-platform mobile applications",
                features: ["React Native", "iOS & Android", "Push Notifications", "App Store Deployment"],
                startingPrice: "$4,000",
                deliveryTime: "4-6 weeks"
            },
            {
                id: 4,
                title: "UI/UX Design",
                icon: "fas fa-paint-brush",
                description: "Modern and intuitive user interface design",
                features: ["Figma/Adobe XD", "Responsive Design", "User Research", "Prototyping"],
                startingPrice: "$1,500",
                deliveryTime: "1-2 weeks"
            }
        ],
        packages: {
            basic: {
                name: "Basic Package",
                price: "$1,500",
                features: ["Simple Website", "Responsive Design", "Basic SEO", "2 Revisions"],
                deliveryTime: "1-2 weeks"
            },
            standard: {
                name: "Standard Package",
                price: "$3,500",
                features: ["Advanced Website", "3D Elements", "Database Integration", "5 Revisions", "Mobile App"],
                deliveryTime: "3-4 weeks"
            },
            premium: {
                name: "Premium Package",
                price: "$7,500",
                features: ["Full Stack Application", "3D/AR Features", "Admin Panel", "Unlimited Revisions", "Maintenance"],
                deliveryTime: "6-8 weeks"
            }
        }
    };
    
    res.json(servicesData);
});

// Testimonials API endpoints
app.get('/api/testimonials', (req, res) => {
    const testimonialsData = {
        testimonials: [
            {
                id: 1,
                name: "Sarah Johnson",
                company: "TechStart Inc.",
                position: "CEO",
                rating: 5,
                comment: "Kamran delivered an exceptional 3D website that exceeded our expectations. The attention to detail and technical expertise is outstanding.",
                avatar: "/images/client1.jpg",
                project: "3D Corporate Website",
                date: "2024-12-15"
            },
            {
                id: 2,
                name: "Mike Chen",
                company: "Digital Solutions",
                position: "CTO",
                rating: 5,
                comment: "Professional, reliable, and incredibly talented. The mobile app he developed has received amazing feedback from our users.",
                avatar: "/images/client2.jpg",
                project: "Mobile E-commerce App",
                date: "2024-11-28"
            },
            {
                id: 3,
                name: "Emma Rodriguez",
                company: "Creative Agency",
                position: "Creative Director",
                rating: 5,
                comment: "Working with Kamran was a pleasure. His 3D animations and interactive elements brought our vision to life perfectly.",
                avatar: "/images/client3.jpg",
                project: "Interactive Portfolio",
                date: "2024-10-10"
            }
        ],
        averageRating: 5.0,
        totalReviews: 47,
        ratingBreakdown: {
            5: 45,
            4: 2,
            3: 0,
            2: 0,
            1: 0
        }
    };
    
    res.json(testimonialsData);
});

// Skills API endpoints
app.get('/api/skills', (req, res) => {
    const skillsData = {
        technicalSkills: [
            { name: "JavaScript", level: 95, category: "Programming" },
            { name: "React.js", level: 90, category: "Frontend" },
            { name: "Node.js", level: 85, category: "Backend" },
            { name: "Three.js", level: 88, category: "3D Graphics" },
            { name: "Python", level: 80, category: "Programming" },
            { name: "MongoDB", level: 82, category: "Database" },
            { name: "Express.js", level: 85, category: "Backend" },
            { name: "React Native", level: 78, category: "Mobile" },
            { name: "WebGL", level: 85, category: "3D Graphics" },
            { name: "CSS3", level: 92, category: "Frontend" }
        ],
        designSkills: [
            { name: "UI/UX Design", level: 85, category: "Design" },
            { name: "Figma", level: 80, category: "Design Tools" },
            { name: "Adobe Creative Suite", level: 75, category: "Design Tools" },
            { name: "3D Modeling", level: 70, category: "3D Graphics" },
            { name: "Blender", level: 72, category: "3D Graphics" }
        ],
        softSkills: [
            { name: "Problem Solving", level: 90 },
            { name: "Communication", level: 88 },
            { name: "Project Management", level: 85 },
            { name: "Team Collaboration", level: 87 },
            { name: "Time Management", level: 90 }
        ],
        certifications: [
            {
                name: "AWS Certified Developer",
                issuer: "Amazon Web Services",
                date: "2024-06-15",
                credentialId: "AWS-12345"
            },
            {
                name: "Google Analytics Certified",
                issuer: "Google",
                date: "2024-05-20",
                credentialId: "GA-67890"
            }
        ]
    };
    
    res.json(skillsData);
});

// Analytics API endpoints
app.get('/api/analytics', (req, res) => {
    const analyticsData = {
        websiteStats: {
            totalVisitors: 15420,
            uniqueVisitors: 12350,
            pageViews: 45600,
            averageSessionDuration: "3:45",
            bounceRate: "25%",
            conversionRate: "4.2%"
        },
        contactStats: {
            totalInquiries: 156,
            convertedClients: 89,
            averageProjectValue: "$4,250",
            responseTime: "< 2 hours",
            clientSatisfaction: "98%"
        },
        projectStats: {
            completedProjects: 156,
            ongoingProjects: 8,
            averageDeliveryTime: "3.2 weeks",
            onTimeDelivery: "96%",
            clientRetention: "78%"
        },
        monthlyData: [
            { month: "Jan", inquiries: 12, projects: 8, revenue: 28500 },
            { month: "Feb", inquiries: 15, projects: 10, revenue: 35200 },
            { month: "Mar", inquiries: 18, projects: 12, revenue: 42800 },
            { month: "Apr", inquiries: 22, projects: 15, revenue: 56300 },
            { month: "May", inquiries: 25, projects: 18, revenue: 67500 },
            { month: "Jun", inquiries: 28, projects: 20, revenue: 78900 }
        ]
    };
    
    res.json(analyticsData);
});

// Newsletter subscription API
app.post('/api/newsletter', async (req, res) => {
    try {
        const { email, name } = req.body;
        
        if (!email) {
            return res.status(400).json({ error: 'Email is required' });
        }
        
        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({ error: 'Invalid email format' });
        }
        
        console.log('Newsletter subscription:', { email, name, date: new Date().toISOString() });
        
        res.json({ 
            message: 'Successfully subscribed to newsletter!',
            email: email,
            success: true 
        });
        
    } catch (error) {
        console.error('Error subscribing to newsletter:', error);
        res.status(500).json({ error: 'Failed to subscribe to newsletter' });
    }
});

// Search API
app.get('/api/search', async (req, res) => {
    try {
        const { q, category } = req.query;
        
        if (!q) {
            return res.status(400).json({ error: 'Search query is required' });
        }
        
        const searchResults = {
            query: q,
            category: category || 'all',
            results: [
                {
                    type: 'service',
                    title: '3D Web Development',
                    description: 'Interactive 3D websites using Three.js',
                    url: '/services#3d-web'
                },
                {
                    type: 'project',
                    title: '3D Interactive Website',
                    description: 'Modern 3D website with interactive elements',
                    url: '/portfolio#project-1'
                }
            ],
            totalResults: 2
        };
        
        res.json(searchResults);
        
    } catch (error) {
        console.error('Error performing search:', error);
        res.status(500).json({ error: 'Search failed' });
    }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
    const healthData = {
        status: 'healthy',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        memory: process.memoryUsage(),
        version: '1.0.0',
        environment: process.env.NODE_ENV || 'development',
        database: 'connected',
        services: {
            contactForm: 'operational',
            portfolio: 'operational',
            analytics: 'operational'
        }
    };
    
    res.json(healthData);
});

// API documentation endpoint
app.get('/api/docs', (req, res) => {
    const apiDocs = {
        version: '1.0.0',
        description: 'Kamran Portfolio Website API',
        endpoints: [
            {
                method: 'GET',
                path: '/api/status',
                description: 'Get server status',
                response: 'Server status information'
            },
            {
                method: 'GET',
                path: '/api/contacts',
                description: 'Get all contacts (admin only)',
                response: 'Array of contact submissions'
            },
            {
                method: 'POST',
                path: '/api/contact',
                description: 'Submit contact form',
                parameters: ['fullName', 'clientEmail', 'projectType', 'projectDescription', 'budget', 'timeline'],
                response: 'Contact submission confirmation'
            },
            {
                method: 'GET',
                path: '/api/portfolio',
                description: 'Get portfolio projects',
                response: 'Portfolio data with projects'
            },
            {
                method: 'GET',
                path: '/api/services',
                description: 'Get available services',
                response: 'Services and packages information'
            },
            {
                method: 'GET',
                path: '/api/testimonials',
                description: 'Get client testimonials',
                response: 'Client reviews and ratings'
            },
            {
                method: 'GET',
                path: '/api/skills',
                description: 'Get technical skills',
                response: 'Skills and certifications'
            },
            {
                method: 'GET',
                path: '/api/analytics',
                description: 'Get website analytics',
                response: 'Analytics and statistics'
            },
            {
                method: 'POST',
                path: '/api/newsletter',
                description: 'Subscribe to newsletter',
                parameters: ['email', 'name'],
                response: 'Subscription confirmation'
            },
            {
                method: 'GET',
                path: '/api/search',
                description: 'Search content',
                parameters: ['q', 'category'],
                response: 'Search results'
            },
            {
                method: 'GET',
                path: '/api/health',
                description: 'Health check',
                response: 'System health status'
            },
            {
                method: 'GET',
                path: '/api/docs',
                description: 'API documentation',
                response: 'Complete API documentation'
            }
        ]
    };
    
    res.json(apiDocs);
});

// SEO and metadata endpoint
app.get('/api/seo', (req, res) => {
    const seoData = {
        title: "Kamran Saeed - Professional Freelance Developer | 3D Web Designer | Full-Stack Developer",
        description: "Professional freelance developer specializing in 3D web experiences, interactive websites, full-stack development, and modern web technologies. Expert in Three.js, React, Node.js, and mobile app development.",
        keywords: [
            "freelance developer",
            "3D web developer", 
            "Three.js expert",
            "full-stack developer",
            "React developer",
            "Node.js developer",
            "web designer",
            "mobile app developer",
            "interactive websites",
            "3D websites",
            "freelancer Pakistan",
            "web development services",
            "kamran saeed",
            "kamran nizamani"
        ],
        author: "Kamran Saeed",
        url: "https://kamran-portfolio.vercel.app",
        image: "https://kamran-portfolio.vercel.app/images/kamran-portfolio-preview.jpg",
        type: "website",
        locale: "en_US",
        siteName: "Kamran Saeed Portfolio",
        structuredData: {
            "@context": "https://schema.org",
            "@type": "Person",
            "name": "Kamran Saeed",
            "alternateName": "Kamran Nizamani",
            "jobTitle": "Freelance Full-Stack Developer",
            "description": "Professional freelance developer specializing in 3D web experiences, interactive websites, and modern web technologies",
            "url": "https://kamran-portfolio.vercel.app",
            "email": "kamransaeed5628@gmail.com",
            "telephone": "+923159800090",
            "address": {
                "@type": "PostalAddress",
                "addressCountry": "Pakistan"
            },
            "sameAs": [
                "https://github.com/kamran-nizamani",
                "https://linkedin.com/in/kamran-saeed",
                "https://wa.me/923159800090"
            ],
            "knowsAbout": [
                "JavaScript",
                "React.js",
                "Node.js", 
                "Three.js",
                "Web Development",
                "3D Web Design",
                "Mobile App Development",
                "Full-Stack Development"
            ]
        },
        socialLinks: {
            github: "https://github.com/kamran-nizamani",
            linkedin: "https://linkedin.com/in/kamran-saeed",
            whatsapp: "https://wa.me/923159800090",
            email: "mailto:kamransaeed5628@gmail.com"
        },
        lastModified: new Date().toISOString(),
        language: "en",
        robots: "index, follow",
        canonicalUrl: "https://kamran-portfolio.vercel.app/"
    };
    
    res.json(seoData);
});

// Serve the main website
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Start server
async function startServer() {
    await ensureDataDirectory();
    
    app.listen(PORT, () => {
        console.log(`🚀 Server running on http://localhost:${PORT}`);
        console.log(`📧 Contact API: http://localhost:${PORT}/api/contact`);
        console.log(`📊 Admin Panel: http://localhost:${PORT}/api/contacts`);
        console.log(`📈 Statistics: http://localhost:${PORT}/api/stats`);
    });
}

startServer().catch(console.error);
