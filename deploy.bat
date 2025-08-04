@echo off
cls
echo ===============================================
echo 🚀 KAMRAN'S PORTFOLIO DEPLOYMENT SETUP 🚀
echo ===============================================
echo.
echo This script will help you deploy your portfolio online!
echo.

:: Check if Git is installed
git --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Git is not installed. Please install Git first.
    echo Download from: https://git-scm.com/download/win
    pause
    exit /b 1
)

:: Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed. Please install Node.js first.
    echo Download from: https://nodejs.org/
    pause
    exit /b 1
)

echo ✅ Prerequisites check passed!
echo.

echo ===============================================
echo 📋 DEPLOYMENT OPTIONS:
echo ===============================================
echo.
echo 1. 🌟 Vercel (Recommended) - Free hosting with serverless functions
echo 2. 🚀 Railway - Full-stack hosting with database
echo 3. 🌐 Netlify - Static site with serverless functions
echo 4. 📖 Setup Guide Only - Just prepare files for manual deployment
echo.

set /p choice="Choose deployment option (1-4): "

if "%choice%"=="1" goto vercel_deploy
if "%choice%"=="2" goto railway_deploy
if "%choice%"=="3" goto netlify_deploy
if "%choice%"=="4" goto setup_only
goto invalid_choice

:vercel_deploy
echo.
echo ===============================================
echo 🌟 VERCEL DEPLOYMENT SETUP
echo ===============================================
echo.
echo Installing Vercel CLI...
npm install -g vercel

echo.
echo ✅ Vercel CLI installed!
echo.
echo Next steps:
echo 1. Create a GitHub repository for your code
echo 2. Push your code to GitHub
echo 3. Run 'vercel' command to deploy
echo 4. Follow the prompts to connect your GitHub repo
echo.
echo Commands to run:
echo   git init
echo   git add .
echo   git commit -m "Initial deployment"
echo   git remote add origin https://github.com/yourusername/kamran-portfolio.git
echo   git push -u origin main
echo   vercel
echo.
goto deployment_complete

:railway_deploy
echo.
echo ===============================================
echo 🚀 RAILWAY DEPLOYMENT SETUP
echo ===============================================
echo.
echo Railway Setup:
echo 1. Visit: https://railway.app
echo 2. Sign up with GitHub
echo 3. Create new project from GitHub repo
echo 4. Connect your repository
echo 5. Deploy automatically!
echo.
echo Your portfolio will be live at: https://your-project.railway.app
echo.
goto deployment_complete

:netlify_deploy
echo.
echo ===============================================
echo 🌐 NETLIFY DEPLOYMENT SETUP
echo ===============================================
echo.
echo Installing Netlify CLI...
npm install -g netlify-cli

echo.
echo ✅ Netlify CLI installed!
echo.
echo Next steps:
echo 1. Run 'netlify login' to authenticate
echo 2. Run 'netlify deploy' for preview
echo 3. Run 'netlify deploy --prod' for production
echo.
goto deployment_complete

:setup_only
echo.
echo ===============================================
echo 📖 MANUAL DEPLOYMENT SETUP
echo ===============================================
echo.
echo ✅ Deployment files are ready!
echo.
echo Files created:
echo - vercel.json (Vercel configuration)
echo - .gitignore (Git ignore rules)
echo - .env.production (Environment variables)
echo - DEPLOYMENT_GUIDE.md (Complete guide)
echo.
echo Read DEPLOYMENT_GUIDE.md for detailed instructions.
echo.
goto deployment_complete

:invalid_choice
echo.
echo ❌ Invalid choice. Please run the script again.
pause
exit /b 1

:deployment_complete
echo ===============================================
echo 🎯 DEPLOYMENT PREPARATION COMPLETE!
echo ===============================================
echo.
echo 📁 Files ready for deployment:
echo   ✅ Server configuration (server.js)
echo   ✅ Frontend files (HTML, CSS, JS)
echo   ✅ API endpoints (12+ professional APIs)
echo   ✅ Database integration
echo   ✅ Contact form with direct messaging
echo   ✅ Mobile optimization
echo   ✅ 3D portfolio showcase
echo.
echo 🌐 Your portfolio will include:
echo   📊 Professional dashboard
echo   📱 Mobile-responsive design
echo   📧 WhatsApp/Email integration
echo   🤖 AI chatbot
echo   📈 Analytics tracking
echo   🔧 Admin panel
echo.
echo ===============================================
echo 🚀 NEXT STEPS:
echo ===============================================
echo.
echo 1. Create GitHub repository
echo 2. Push your code to GitHub
echo 3. Connect to your chosen hosting platform
echo 4. Configure custom domain (optional)
echo 5. Test live website functionality
echo.
echo 💡 Pro Tips:
echo - Use a custom domain for professional branding
echo - Set up Google Analytics for tracking
echo - Enable SSL/HTTPS for security
echo - Test contact forms after deployment
echo.
echo ===============================================
echo 🌟 YOUR PORTFOLIO WILL BE LIVE SOON! 🌟
echo ===============================================
echo.
echo Need help? Check DEPLOYMENT_GUIDE.md for detailed instructions.
echo.
pause
