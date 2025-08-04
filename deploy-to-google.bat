@echo off
echo ============================================
echo    KAMRAN'S WEBSITE DEPLOYMENT HELPER
echo ============================================
echo.
echo Choose your deployment method:
echo.
echo 1. Vercel (Recommended - Free & Fast)
echo 2. Netlify (Drag & Drop)
echo 3. Railway (GitHub Deploy)
echo 4. GitHub Pages (Free)
echo.
echo ============================================
echo STEP 1: PREPARE FILES
echo ============================================
echo.
echo Your website files are ready in:
echo %cd%
echo.
echo Files included:
dir /b *.html *.js *.css *.json *.xml *.txt
echo.
echo ============================================
echo STEP 2: CHOOSE DEPLOYMENT
echo ============================================
echo.
echo OPTION 1 - VERCEL (EASIEST):
echo 1. Go to https://vercel.com
echo 2. Sign up with GitHub
echo 3. Click "New Project"
echo 4. Upload this folder
echo 5. Click "Deploy"
echo 6. Get your live URL!
echo.
echo OPTION 2 - NETLIFY (DRAG & DROP):
echo 1. Go to https://netlify.com
echo 2. Drag this entire folder to the deploy area
echo 3. Get instant live URL!
echo.
echo OPTION 3 - RAILWAY:
echo 1. Go to https://railway.app
echo 2. Connect GitHub account
echo 3. Deploy from repository
echo.
echo ============================================
echo STEP 3: AFTER DEPLOYMENT
echo ============================================
echo.
echo 1. Copy your live URL (e.g., https://yoursite.vercel.app)
echo 2. Go to https://search.google.com/search-console
echo 3. Add your website URL
echo 4. Submit sitemap: yoursite.com/sitemap.xml
echo 5. Wait 24-48 hours for Google indexing
echo.
echo ============================================
echo YOUR WEBSITE WILL BE SEARCHABLE AS:
echo ============================================
echo.
echo "Kamran web developer"
echo "Kamran Saeed freelancer"
echo "Kamran Nizamani portfolio"
echo "3D web developer Pakistan"
echo site:yourwebsite.com
echo.
echo ============================================
echo Press any key to open deployment sites...
echo ============================================
pause

start https://vercel.com
start https://netlify.com
start https://railway.app
start https://search.google.com/search-console

echo.
echo Deployment sites opened in your browser!
echo Choose one and deploy your website.
echo.
echo After deployment, follow the Google Search Console steps
echo in the GOOGLE_VERIFICATION_GUIDE.md file.
echo.
pause
