@echo off
cls
echo =echo 🌐 Main Website:         http://localhost:3000
echo 📊 Admin Panel:          http://localhost:3000/admin.html
echo 🔧 Backend Dashboard:    http://localhost:3000/backend-dashboard.html
echo 🧪 Backend Tester:       http://localhost:3000/test-backend.html
echo 📱 Chrome Mobile Test:   http://localhost:3000/chrome-mobile.html
echo 🚀 API Testing Center:   http://localhost:3000/api-testing.html
echo 🌍 Deployment Center:    http://localhost:3000/deployment-center.html=========================================
echo 🚀 KAMRAN'S PORTFOLIO BACKEND SERVER 🚀
echo ===============================================
echo.
echo Starting Node.js Express Server...
echo.

:: Start the server
start "Kamran Portfolio Server" node server.js

:: Wait a moment for server to start
timeout /t 3 >nul

echo.
echo ✅ SERVER STARTED SUCCESSFULLY!
echo.
echo ===============================================
echo � ACCESS YOUR WEBSITE:
echo ===============================================
echo.
echo 🌐 Main Website:         http://localhost:3000
echo � Admin Panel:          http://localhost:3000/admin.html
echo 🔧 Backend Dashboard:    http://localhost:3000/backend-dashboard.html
echo 🧪 Backend Tester:       http://localhost:3000/test-backend.html
echo 📱 Chrome Mobile Test:   http://localhost:3000/chrome-mobile.html
echo.
echo ===============================================
echo � MOBILE ACCESS (Same WiFi Network):
echo ===============================================
echo.
echo Replace 'localhost' with your computer's IP address
echo Example: http://192.168.1.100:3000
echo.
echo ===============================================
echo 🛠️ BACKEND FEATURES:
echo ===============================================
echo.
echo ✅ Contact Form Submissions with Data Storage
echo ✅ Admin Panel for Managing Contacts  
echo ✅ Real-time Backend Connection Monitoring
echo ✅ Comprehensive API Testing Tools
echo ✅ Mobile Device Testing Support
echo ✅ WhatsApp, Email & Phone Integration
echo ✅ AI Chatbot with Personalized Responses
echo ✅ Professional 3D Portfolio Showcase
echo.
echo ===============================================
echo 📡 API ENDPOINTS:
echo ===============================================
echo.
echo GET  /api/status     - Server status check
echo GET  /api/contacts   - List all contacts (admin)
echo GET  /api/stats      - Backend statistics
echo POST /api/contact    - Submit contact form
echo PUT  /api/contacts   - Clear all contacts (testing)
echo GET  /api/portfolio  - Portfolio projects data
echo GET  /api/services   - Available services & packages
echo GET  /api/testimonials - Client testimonials & reviews
echo GET  /api/skills     - Technical skills & certifications
echo GET  /api/analytics  - Website analytics & metrics
echo POST /api/newsletter - Newsletter subscription
echo GET  /api/search     - Content search functionality
echo GET  /api/health     - System health monitoring
echo GET  /api/docs       - Complete API documentation
echo.
echo ===============================================
echo 📋 NEXT STEPS:
echo ===============================================
echo.
echo 1. Open http://localhost:3000/backend-dashboard.html
echo 2. Run comprehensive backend tests
echo 3. Check contact form submissions
echo 4. Monitor real-time connections
echo 5. Test mobile access if needed
echo.
echo Press any key to open Backend Dashboard...
pause >nul

:: Open the backend dashboard
start http://localhost:3000/backend-dashboard.html

echo.
echo ===============================================
echo 🎯 BACKEND DASHBOARD OPENED!
echo ===============================================
echo.
echo Monitor your backend connections and test all
echo functionality from the dashboard interface.
echo.
echo Keep this window open to maintain the server.
echo Press Ctrl+C to stop the server when done.
echo.
pause
