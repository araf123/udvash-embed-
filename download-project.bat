@echo off
echo Setting up StudyHub locally...
echo.

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Node.js is not installed!
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

echo Node.js is installed ✓
echo.

REM Install dependencies
echo Installing dependencies...
npm install
if %errorlevel% neq 0 (
    echo ERROR: Failed to install dependencies
    pause
    exit /b 1
)

echo Dependencies installed ✓
echo.

REM Check for .env file
if not exist ".env" (
    echo.
    echo WARNING: .env file not found!
    echo Please create a .env file with your database connection:
    echo.
    echo NODE_ENV=development
    echo DATABASE_URL=your_database_url_here
    echo.
    pause
)

REM Set up database
echo Setting up database tables...
npx drizzle-kit push
if %errorlevel% neq 0 (
    echo ERROR: Failed to set up database
    echo Make sure your DATABASE_URL is correct in .env file
    pause
    exit /b 1
)

echo Database setup complete ✓
echo.

echo Setup complete! 
echo.
echo To start the application, run:
echo npx tsx server/index.ts
echo.
echo Then open http://localhost:5000 in your browser
echo.
pause