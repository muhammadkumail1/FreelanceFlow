# FreelanceFlow Deployment Guide

Deploy FreelanceFlow to **Vercel (Frontend)** and **Render (Backend)** in 15 minutes.

---

## Deployment Architecture

```
┌─────────────────────────┐
│   Vercel Frontend       │
│  *.vercel.app          │
└────────────┬────────────┘
             │ HTTPS
             ▼
┌─────────────────────────┐
│   Render Backend        │
│  *.onrender.com         │
└─────────────────────────┘
```

---

## Part 1: Deploy Backend to Render

### Step 1.1: Prepare Backend

1. Ensure your Git repo is up-to-date:
```bash
cd c:\Users\hp\Desktop\Freelance\Hackathon
git add .
git commit -m "Deployment configuration for Render"
git push origin main
```

2. Verify these files exist in the root or backend folder:
   - `runtime.txt` ✓ (Python version)
   - `render.yaml` ✓ (Deployment config)
   - `backend/requirements.txt` ✓ (Dependencies)
   - `backend/.env.example` ✓ (Template)

### Step 1.2: Create Render Account

1. Go to https://render.com
2. Sign up (GitHub recommended for easier deployment)
3. Click "New" → "Web Service"
4. Connect your GitHub repo (https://github.com/muhammadkumail1/Hackathon)

### Step 1.3: Configure Render Service

When creating the service, set:

| Field | Value |
|-------|-------|
| **Name** | `freelanceflow-backend` |
| **Repo** | `muhammadkumail1/Hackathon` |
| **Branch** | `main` |
| **Root Directory** | `backend` |
| **Runtime** | `Python 3` |
| **Build Command** | `pip install -r requirements.txt` |
| **Start Command** | `uvicorn main:app --host 0.0.0.0 --port 8000` |
| **Environment** | `production` |
| **Auto-deploy** | ✓ (checked) |

### Step 1.4: Set Environment Variables (Critical!)

In Render dashboard, go to **Environment** tab and add:

```
GROQ_API_KEY = gsk_your_actual_key_from_console.groq.com
FRONTEND_URL = https://freelanceflow.vercel.app  (set after frontend deployed)
DATABASE_PATH = ./data/freelanceflow.db
ENVIRONMENT = production
```

**Where to get GROQ_API_KEY:**
1. Go to https://console.groq.com
2. Create new API key
3. Copy and paste here

### Step 1.5: Deploy

1. Click "Create Web Service"
2. Render will automatically:
   - Clone your repo
   - Install dependencies
   - Run the build command
   - Start the server
3. **Wait 5-10 minutes**. You'll see logs in the "Logs" tab.
4. Once done, copy your backend URL:
   ```
   https://freelanceflow-backend.onrender.com
   ```

---

## Part 2: Deploy Frontend to Vercel

### Step 2.1: Prepare Frontend

Before deploying, create `.env.production` in `frontend/` folder:

```bash
# frontend/.env.production
VITE_API_BASE=https://freelanceflow-backend.onrender.com
VITE_WS_BASE=wss://freelanceflow-backend.onrender.com
```

Then commit and push:
```bash
git add .
git commit -m "Add production environment variables"
git push origin main
```

### Step 2.2: Create Vercel Account

1. Go to https://vercel.com
2. Sign up with GitHub
3. Authorize Vercel to access your GitHub repos

### Step 2.3: Import Project

1. Click "Add New" → "Project"
2. Search for and select `Hackathon` repo
3. Click "Import"

### Step 2.4: Configure Project

When importing, Vercel should auto-detect:
- **Framework**: Vite
- **Root Directory**: `frontend`
- **Build Command**: `npm run build` ✓ (should be auto-detected)
- **Output Directory**: `dist` ✓

**Add Environment Variables** (if not auto-detected):

Go to "Settings" → "Environment Variables" and add:

```
VITE_API_BASE = https://freelanceflow-backend.onrender.com
VITE_WS_BASE = wss://freelanceflow-backend.onrender.com
```

### Step 2.5: Deploy

1. Click "Deploy"
2. **Wait 3-5 minutes**
3. Once done, you'll get a URL like:
   ```
   https://freelanceflow.vercel.app
   ```

---

## Part 3: Update Backend with Frontend URL

Now that your frontend is deployed, update your Render backend:

1. Go to Render dashboard → `freelanceflow-backend` service
2. Click "Settings"
3. Update **Environment Variables**:
   ```
   FRONTEND_URL = https://freelanceflow.vercel.app (your actual Vercel URL)
   ```
4. Click "Save" - this will auto-redeploy

---

## Part 4: Verify Everything Works

### Test 1: Health Check

Open in browser:
```
https://freelanceflow-backend.onrender.com/api/health
```

**Expected response:**
```json
{"status": "ok", "service": "FreelanceFlow"}
```

### Test 2: Frontend Loading

Open:
```
https://freelanceflow.vercel.app
```

**Expected:** Login page loads, no console errors

### Test 3: Full Pipeline

1. Open frontend at `https://freelanceflow.vercel.app`
2. Select profile (Ahmed Khan pre-filled)
3. Click "Run Both Pipelines"
4. Watch the **Pipeline** tab for agent updates
5. Verify results display in **Output** tab

---

## Common Issues & Fixes

### Issue 1: "Backend connection refused"
**Cause:** WebSocket can't connect to wss://...  
**Fix:**
- Check Render backend is running (go to service logs)
- Verify VITE_WS_BASE in Vercel env vars is correct
- Make sure you're using `wss://` (WebSocket Secure), not `ws://`

### Issue 2: "419 CORS error"
**Cause:** Frontend domain not in backend CORS whitelist  
**Fix:**
1. Go to Render backend logs
2. Copy your Vercel URL
3. Update `FRONTEND_URL` env var in Render
4. Trigger redeploy

### Issue 3: "GROQ_API_KEY not found"
**Cause:** Environment variable not set in Render  
**Fix:**
1. Go to Render → `freelanceflow-backend` → Settings → Environment Variables
2. Add `GROQ_API_KEY=gsk_your_actual_key`
3. Save (will auto-redeploy)

### Issue 4: Database not persisting
**Cause:** SQLite stored in ephemeral /tmp (on Render free tier)  
**Fix:**
- **Free tier:** Data resets on each redeploy (expected behavior)
- **Upgrade to Paid Render:** Use Persistent Disk (configured in render.yaml)

---

## Rollback / Redeploy

If something breaks:

### Vercel
1. Go to Vercel dashboard
2. Click deployment
3. Click "Promote to Production"

### Render
1. Go to Render → Backend service
2. Click "Manual Deploy" or look at "Deploys" tab
3. Roll back to previous successful deploy

---

## Monitoring

### Render Backend Logs
- Go to service → "Logs" tab
- Real-time streaming of all errors
- Check here if pipeline fails

### Vercel Frontend Logs
- Go to project → "Deployments"
- Click deployment → "Logs"
- Build logs visible if deployment fails

---

## Cost Estimate

| Service | Tier | Cost | Limit |
|---------|------|------|-------|
| **Vercel** | Hobby (Free) | $0 | Unlimited deployments, auto-scaling |
| **Render** | Free Tier | $0 | Spins down after 15 min inactivity, 100 GB/mo bandwidth |
| **Groq API** | Free Tier | $0 | 30 requests/min, 24-hour rolling window |
| **Total** | | **$0** | Suitable for MVP / hackathon |

### For Production:
- **Render Paid:** $7/mo (always-on server)
- **Vercel Pro:** $20/mo (optional, rarely needed)

---

## Next Steps

1. ✅ Push code to GitHub
2. ✅ Deploy backend to Render
3. ✅ Get Render backend URL
4. ✅ Deploy frontend to Vercel
5. ✅ Update Render env vars with Vercel URL
6. ✅ Test pipeline end-to-end
7. 📊 Monitor logs weekly

---

## GitHub Links & Credentials

- **Repo:** https://github.com/muhammadkumail1/Hackathon
- **Demo Users:**
  - Ahmed Khan (Filer) — Password: `demo123`
  - Sara Ahmed (Non-Filer) — Password: `demo123`

---

**Deployment Status:** Ready to deploy  
**Expected Time:** 15-20 minutes  
**Downtime:** None (static site deployment)
