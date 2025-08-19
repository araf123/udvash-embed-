# Local Setup Guide for StudyHub

This guide will help you run your educational video webapp on your local Windows machine.

## Step 1: Install Node.js
1. Go to https://nodejs.org/
2. Download the LTS version (recommended)
3. Run the installer and follow the steps
4. Open Command Prompt and type `node --version` to verify

## Step 2: Download Your Project
1. Download all files from your Replit project
2. Create a folder like `C:\StudyHub`
3. Extract all files there

## Step 3: Install Dependencies
1. Open Command Prompt
2. Navigate to your project folder: `cd C:\StudyHub`
3. Run: `npm install`

## Step 4: Set Up Database
You have two options:

### Option A: Keep Using Neon (Easiest)
1. Create a `.env` file in your project folder
2. Add your Neon connection string:
```
NODE_ENV=development
DATABASE_URL=your_neon_connection_string_here
```

### Option B: Local PostgreSQL (Advanced)
1. Install PostgreSQL from https://www.postgresql.org/download/windows/
2. Create a database called `studyhub`
3. Update your `.env` file with local connection

## Step 5: Set Up Database Tables
1. In Command Prompt, run: `npx drizzle-kit push`

## Step 6: Start the Application
1. Run: `npx tsx server/index.ts`
2. Open your browser and go to: http://localhost:5000

## Common Issues & Solutions

### "tsx is not recognized"
- Run: `npm install -g tsx`

### "Cannot connect to database"
- Check your DATABASE_URL in the .env file
- Make sure Neon database is accessible

### "Port 5000 already in use"
- Change port in server/index.ts or stop other applications using port 5000

### "npm command not found"
- Restart Command Prompt after installing Node.js
- Make sure Node.js was installed correctly

## File Structure
Your project should look like this:
```
StudyHub/
├── client/
├── server/
├── shared/
├── package.json
├── .env
└── tsconfig.json
```

## Need Help?
If you get stuck on any step, tell me exactly what error message you see and I'll help you fix it.