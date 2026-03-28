# Deployment Checklist - Vercel + Render

Complete the following steps to deploy FreelanceFlow to production.

## Pre-Deployment ✅

- [x] Backend syntax verified
- [x] Frontend build tested locally
- [x] Git repo up-to-date and pushed
- [x] Environment files created (.env.example files)
- [x] CORS configuration updated
- [x] GROQ API key obtained from console.groq.com

---

## Backend Deployment (Render)

### Setup
- [ ] Create Render account (render.com)
- [ ] Connect GitHub repo to Render
- [ ] Create Web Service with these settings:
  - Name: `freelanceflow-backend`
  - Root Directory: `backend`
  - Runtime: Python 3
  - Build Command: `pip install -r requirements.txt`
  - Start Command: `uvicorn main:app --host 0.0.0.0 --port 8000`

### Environment Variables
- [ ] Set `GROQ_API_KEY` = [your key from console.groq.com]
- [ ] Set `FRONTEND_URL` = [leave empty for now, update after frontend deployed]
- [ ] Set `DATABASE_PATH` = `./data/freelanceflow.db`
- [ ] Set `ENVIRONMENT` = `production`

### Verification
- [ ] Backend deployed successfully
- [ ] Copy backend URL: `https://freelanceflow-backend.onrender.com`
- [ ] Test health endpoint: `https://freelanceflow-backend.onrender.com/api/health`

---

## Frontend Deployment (Vercel)

### Setup
- [ ] Create Vercel account (vercel.com)
- [ ] Connect GitHub to Vercel
- [ ] Import `Hackathon` repository
- [ ] Set Root Directory: `frontend`
- [ ] Vercel should auto-detect build command: `npm run build`

### Environment Variables
In Vercel project settings, add:
- [ ] `VITE_API_BASE` = `https://freelanceflow-backend.onrender.com`
- [ ] `VITE_WS_BASE` = `wss://freelanceflow-backend.onrender.com`

### Verification
- [ ] Frontend deployed successfully
- [ ] Copy frontend URL: `https://freelanceflow.vercel.app`
- [ ] Open URL in browser - should see FreelanceFlow login page

---

## Post-Deployment Configuration

- [ ] Update Render backend `FRONTEND_URL` environment variable:
  - Go to Render → freelanceflow-backend → Settings → Environment Variables
  - Set `FRONTEND_URL` = [your Vercel URL, e.g., https://freelanceflow.vercel.app]
  - This triggers auto-redeploy

---

## Testing

### API Health
- [ ] Health check: `https://freelanceflow-backend.onrender.com/api/health`
- Expected: `{"status": "ok", "service": "FreelanceFlow"}`

### Frontend Access
- [ ] Open `https://freelanceflow.vercel.app`
- [ ] Login with Ahmed Khan / demo123
- [ ] Go to Setup tab - see profiles loaded
- [ ] Click "Pipeline" - run both pipelines
- [ ] Watch real-time agent updates via WebSocket
- [ ] Verify results display in Output tab

### Full Pipeline Test
- [ ] Test with both demo users (Ahmed Khan, Sara Ahmed)
- [ ] Check that rates update
- [ ] Verify dual recommendations display
- [ ] No console errors in browser DevTools

---

## Troubleshooting

| Problem | Cause | Fix |
|---------|-------|-----|
| 502 Bad Gateway | Backend not running | Check Render logs, ensure GROQ_API_KEY is set |
| CORS error | Frontend domain not allowed | Update FRONTEND_URL in Render, trigger redeploy |
| WebSocket disconnect | WSS endpoint wrong | Verify VITE_WS_BASE in Vercel uses `wss://`, not `ws://` |
| Pipeline hangs | API call failing | Check browser DevTools Network tab |

---

## Deployment URLs

After completing above steps, you'll have:

- **Frontend:** https://freelanceflow.vercel.app
- **Backend:**  https://freelanceflow-backend.onrender.com
- **GitHub:**   https://github.com/muhammadkumail1/Hackathon

---

## Next Steps (Optional)

- [ ] Set up custom domain on Vercel (freelanceflow.com, etc.)
- [ ] Upgrade Render from free to paid tier ($7/mo) for always-on servers
- [ ] Set up monitoring/alerting with Render's built-in error tracking
- [ ] Add analytics to frontend (Vercel Web Analytics, Plausible, etc.)
- [ ] Configure GitHub Actions for automated testing on push
