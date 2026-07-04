# Deployment & GitHub Guide

This guide explains how to upload your project to GitHub and deploy it to Vercel without exposing your company Gemini API Key. Follow these steps carefully!

---

## 1. Local Configuration (Before uploading to GitHub)

Since you are uploading to a **public GitHub repository**, you must make sure your API Key is not written inside your files.

### Step A: Keep `config.js` local
Create a `.gitignore` file in your root folder (`warm_up/`). This tells Git to never upload your private `config.js` to GitHub.

Create a file named `.gitignore` with the following content:
```text
# Ignore the configuration file containing private keys
config.js
```

### Step B: Create a Template for GitHub
Create a file named `config.example.js` in the root folder (`warm_up/`). This shows other developers what structure the config needs without exposing your key:
```javascript
// config.example.js
// Template configuration file for PrepDay.
// This is committed to GitHub. Do NOT paste your real API key here.
window.PREPDAY_COMPANY_API_KEY = "PASTE_YOUR_GEMINI_API_KEY_HERE";
```

### Step C: Update `config.js` Locally
Ensure your local `config.js` file has your actual company Gemini API Key so it works while you test locally:
```javascript
// config.js
// This file stays on your computer. It is NEVER uploaded to GitHub.
window.PREPDAY_COMPANY_API_KEY = "your_actual_private_gemini_api_key_here";
```

---

## 2. Deploying to Vercel (Injecting the API Key)

When you deploy a static site to Vercel, Vercel lets you inject environment variables into your build script automatically.

### Step A: Configure Vercel Project Environment Variable
1. Go to your **Vercel Dashboard** and click **New Project** to import your repository from GitHub.
2. Under the **Environment Variables** section of the Vercel project configuration page, add a new variable:
   - **Name**: `GEMINI_API_KEY`
   - **Value**: `[Paste your actual private company Gemini API key here]`
3. Click **Add**.

### Step B: Configure the Vercel Build Command
Since Vercel is hosting a static site, we need it to write the `config.js` file dynamically during deployment using the environment variable we just created.

1. In the Vercel project settings, locate the **Build & Development Settings** section.
2. Toggle the **Build Command** switch to override the default and enter:
   ```bash
   echo "window.PREPDAY_COMPANY_API_KEY = '$GEMINI_API_KEY';" > config.js
   ```
3. Leave the **Output Directory** as default (or set it to `.` since your files are in the root directory).
4. Click **Deploy**.

Vercel will now automatically create the secure `config.js` file with your private key every time it deploys, keeping the key completely hidden from GitHub!
