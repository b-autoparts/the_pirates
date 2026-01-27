# Deployment Plan: The Pirates Online

Deploy your cooperative poker game for worldwide play with friends.

---

## Tech Stack Summary

| Component | Technology | Deployment Need |
|-----------|------------|-----------------|
| Frontend | Next.js 14, React 18, Tailwind | Static/SSR hosting |
| Backend | Express + Socket.IO | WebSocket-capable server |
| Database | None (in-memory) | No database needed |
| Real-time | Socket.IO | Persistent WebSocket connections |

---

## Recommended Provider Combination

### **Best Option: Vercel (Frontend) + Railway (Backend)**

| Provider | Component | Cost | Why |
|----------|-----------|------|-----|
| **Vercel** | Frontend | Free tier | Built for Next.js, automatic deployments, global CDN |
| **Railway** | Backend | ~$5/month | Excellent WebSocket support, Docker-ready, easy setup |

**Total estimated cost: $0-5/month** for casual use with friends.

---

## Alternative Options

### Budget-Friendly Alternatives

| Frontend | Backend | Total Cost | Trade-offs |
|----------|---------|------------|------------|
| Vercel (free) | Render (free) | $0 | Backend sleeps after 15 min inactivity |
| Vercel (free) | Fly.io (free) | $0 | 3 free machines, slight complexity |
| Netlify (free) | Railway ($5) | ~$5 | Netlify works but Vercel better for Next.js |

### Production-Grade (If Game Gets Popular)

| Frontend | Backend | Total Cost | Benefits |
|----------|---------|------------|----------|
| Vercel Pro | Railway Pro | ~$25/month | More resources, better support |
| Vercel Pro | Fly.io | ~$20/month | Edge deployment, low latency globally |

---

## Step-by-Step Deployment Guide

> **Note on FRONTEND_URL**: You won't know the frontend URL until after deploying to Vercel.
> The solution is to deploy backend first with a temporary setting, then update it after deploying the frontend.

### Phase 1: Deploy Backend on Railway (First)

#### 1.1 Create Railway Account
1. Go to [railway.app](https://railway.app)
2. Sign up with GitHub (recommended for auto-deploy)

#### 1.2 Create New Project
1. Click **"New Project"**
2. Select **"Deploy from GitHub repo"**
3. Connect your GitHub account and select the repository
4. Railway will detect the Dockerfile

#### 1.3 Configure Backend Service
1. Click on the deployed service
2. Go to **Settings** → **Root Directory** → Set to `backend`
3. Go to **Variables** and add:
   ```
   PORT=3001
   HOST=0.0.0.0
   NODE_ENV=production
   FRONTEND_URL=http://localhost:3000
   ```
   > **Important**: Use `http://localhost:3000` as a temporary placeholder. We'll update this after deploying the frontend.

4. Go to **Settings** → **Networking** → **Generate Domain**
5. **Copy your backend URL**: `https://your-backend.up.railway.app` (you'll need this for Phase 2)
<!-- thepirates-production.up.railway.app -->
#### 1.4 Verify Backend
```bash
curl https://thepirates-production.up.railway.app/health
```
Should return: `{"status":"ok","timestamp":"..."}`

---

### Phase 2: Deploy Frontend on Vercel

#### 2.1 Create Vercel Account
1. Go to [vercel.com](https://vercel.com)
2. Sign up with GitHub

#### 2.2 Import Project
1. Click **"Add New Project"**
2. Import your GitHub repository
3. Configure:
   - **Root Directory**: `frontend`
   - **Framework Preset**: Next.js (auto-detected)

#### 2.3 Configure Environment Variables
Add this environment variable (using the backend URL from Phase 1):
```
NEXT_PUBLIC_SOCKET_URL=https://your-backend.up.railway.app
```

#### 2.4 Deploy
1. Click **Deploy**
2. Wait for build to complete
3. **Copy your frontend URL**: `https://your-app.vercel.app` (you'll need this for Phase 3)

---

### Phase 3: Update CORS Settings (Critical!)

Now that you have the frontend URL, update the backend to only accept connections from your frontend:

1. Go back to Railway → Your project → Variables
2. Update `FRONTEND_URL`:
   ```
   FRONTEND_URL=https://your-app.vercel.app
   ```
3. Railway will auto-redeploy (takes ~1 minute)

> **Security Note**: This restricts WebSocket connections to only your frontend domain, preventing unauthorized access.

#### Multiple Frontend URLs (Optional)
If you need to allow multiple origins (e.g., custom domain + Vercel domain):
```
FRONTEND_URL=https://your-app.vercel.app,https://pirates.yourdomain.com
```

---

## Security Features (Already Implemented)

The codebase includes the following security measures:

### CORS Protection
- Backend only accepts connections from URLs specified in `FRONTEND_URL`
- Supports multiple origins (comma-separated)
- Defaults to `localhost:3000` for development

### Input Validation
- **Player names**: Max 20 chars, alphanumeric + spaces/hyphens only
- **Room codes**: Must be exactly 6 alphanumeric characters
- **Game modes**: Validated against allowed values
- **Chip IDs**: Alphanumeric and underscores only

### Rate Limiting
- Max 20 WebSocket events per second per connection
- Prevents spam and basic DoS attacks

### What's Protected Against
- XSS injection in player names
- SQL injection patterns
- Command injection attempts
- Path traversal attacks

> **No code changes needed** - security is already configured. Just set your environment variables correctly.

---

## Environment Variables Summary

### Frontend (Vercel)
| Variable | Value | Required |
|----------|-------|----------|
| `NEXT_PUBLIC_SOCKET_URL` | `https://your-backend.up.railway.app` | Yes |

### Backend (Railway)
| Variable | Value | Required |
|----------|-------|----------|
| `PORT` | `3001` | Yes |
| `HOST` | `0.0.0.0` | Yes |
| `NODE_ENV` | `production` | Yes |
| `FRONTEND_URL` | `https://your-app.vercel.app` | Yes |

---

## Post-Deployment Checklist

### Functionality
- [ ] Backend health check responds at `/health`
- [ ] Frontend loads without errors
- [ ] Can create a room
- [ ] Can join a room with room code
- [ ] Real-time updates work (see other players join)
- [ ] Game actions sync between players
- [ ] Test with a friend from a different network

### Security
- [ ] `FRONTEND_URL` is set to your actual Vercel domain (not `*` or `localhost`)
- [ ] No CORS errors in browser console
- [ ] WebSocket connects via `wss://` (secure)
- [ ] Invalid player names are rejected (try special characters)

---

## Troubleshooting

### WebSocket Connection Fails / CORS Errors
**Symptoms**: Browser console shows "CORS policy" errors, socket won't connect

**Solutions**:
1. Verify `FRONTEND_URL` on Railway matches your Vercel domain **exactly**:
   - Include `https://` prefix
   - No trailing slash
   - Correct: `https://my-app.vercel.app`
   - Wrong: `my-app.vercel.app` or `https://my-app.vercel.app/`

2. If using custom domain, include both URLs:
   ```
   FRONTEND_URL=https://my-app.vercel.app,https://pirates.mydomain.com
   ```

3. Check Railway redeployed after changing variables (takes ~1 min)

4. Clear browser cache and hard refresh (Ctrl+Shift+R)

### Backend Not Starting
- Check Railway logs for errors
- Verify `PORT` is set to `3001`
- Verify `HOST` is set to `0.0.0.0`
- Ensure Dockerfile builds successfully

### Players Can't Join Room
- Verify both players are using the same URL (not mixing localhost with production)
- Check that room codes are being generated correctly
- Room codes are case-insensitive (auto-converted to uppercase)

### "Invalid player name" Error
- Player names can only contain: letters, numbers, spaces, underscores, hyphens
- Max length: 20 characters
- Emoji and special characters are removed

---

## Custom Domain (Optional)

### Frontend (Vercel)
1. Go to Project Settings → Domains
2. Add your domain (e.g., `pirates.yourdomain.com`)
3. Update DNS records as instructed

### Backend (Railway)
1. Go to Service Settings → Networking
2. Add custom domain (e.g., `pirates-api.yourdomain.com`)
3. Update DNS records

**Important: After adding custom domains, update environment variables:**
- Update `FRONTEND_URL` on Railway with your new frontend domain
- Update `NEXT_PUBLIC_SOCKET_URL` on Vercel with your new backend domain
- Redeploy both services

---

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                        INTERNET                              │
└─────────────────────────────────────────────────────────────┘
                              │
          ┌───────────────────┼───────────────────┐
          │                   │                   │
          ▼                   ▼                   ▼
     ┌─────────┐        ┌─────────┐        ┌─────────┐
     │ Player 1│        │ Player 2│        │ Player 3│
     │ Browser │        │ Browser │        │ Browser │
     └────┬────┘        └────┬────┘        └────┬────┘
          │                   │                   │
          └───────────────────┼───────────────────┘
                              │
                    ┌─────────┴─────────┐
                    │                   │
                    ▼                   ▼
           ┌───────────────┐   ┌───────────────────┐
           │    VERCEL     │   │     RAILWAY       │
           │   (Frontend)  │   │    (Backend)      │
           │               │   │                   │
           │  Next.js App  │◄──│  Express Server   │
           │  Static CDN   │   │  Socket.IO        │
           │               │   │  Game Logic       │
           └───────────────┘   └───────────────────┘
                                        │
                                        ▼
                               ┌───────────────┐
                               │   In-Memory   │
                               │   Game State  │
                               │   (Rooms/     │
                               │    Players)   │
                               └───────────────┘
```

---

## Cost Breakdown

### Free Tier Usage
| Service | Free Tier Limits |
|---------|------------------|
| Vercel | 100GB bandwidth, unlimited deployments |
| Railway | $5 free credit/month, then pay-as-you-go |
| Render (alternative) | 750 hours/month, sleeps after 15 min |

### Estimated Monthly Costs (Casual Use)
- **Vercel**: $0 (free tier sufficient)
- **Railway**: $0-5 (free credit covers light use)
- **Total**: $0-5/month

---

## Next Steps

1. Push your code to GitHub (if not already)
2. Sign up for Railway and Vercel
3. Follow Phase 1 to deploy backend
4. Follow Phase 2 to deploy frontend
5. Update environment variables
6. Test with friends!

---

## Share With Friends

Once deployed, share your game URL:
```
https://your-app.vercel.app
```

Players just need to:
1. Open the URL
2. One person creates a room
3. Share the 6-character room code
4. Others join with the code
5. Play!
