# Troubleshooting Guide

## Common Errors and Solutions

### 1. **Frontend: "Cannot find module '../components/Layout'"**
**Solution:** ✅ Fixed - Layout component has been recreated at `frontend/src/components/Layout.tsx`

### 2. **Frontend: Module not found errors**
**Solution:** Run:
```bash
cd frontend
npm install
```

### 3. **Backend: Cannot find module 'form-data'**
**Solution:** Run:
```bash
cd backend
npm install
```

### 4. **Backend: MongoDB connection error**
**Error:** `MongoServerError: connect ECONNREFUSED`
**Solution:**
- Make sure MongoDB is running locally, OR
- Update `MONGO_URI` in `backend/.env` to your MongoDB Atlas connection string
- Check MongoDB is accessible on port 27017

### 5. **AI Service: ModuleNotFoundError**
**Error:** `ModuleNotFoundError: No module named 'fastapi'`
**Solution:**
```bash
cd ai-service
python -m venv .venv
. .venv/Scripts/Activate.ps1  # Windows PowerShell
pip install -r requirements.txt
```

### 6. **AI Service: Sentence Transformers download slow**
**Note:** First run downloads the model (~90MB). This is normal and takes 1-2 minutes.

### 7. **Frontend: CORS errors**
**Error:** `Access to XMLHttpRequest blocked by CORS policy`
**Solution:** 
- Ensure backend is running on port 4000
- Check `backend/src/server.ts` has CORS enabled (it should)
- Verify `frontend/vite.config.ts` proxy is configured correctly

### 8. **Backend: Port already in use**
**Error:** `Error: listen EADDRINUSE: address already in use :::4000`
**Solution:**
- Change `PORT` in `backend/.env` to a different port (e.g., 4001)
- Or kill the process using port 4000:
  ```bash
  # Windows PowerShell
  netstat -ano | findstr :4000
  taskkill /PID <PID> /F
  ```

### 9. **Frontend: Blank page / White screen**
**Solution:**
- Open browser console (F12) and check for errors
- Verify all services are running:
  - Backend: http://localhost:4000/health
  - AI Service: http://localhost:8000/health
- Check `frontend/src/main.tsx` is correct

### 10. **Analysis fails with "AI Service Error"**
**Solution:**
- Check AI service is running: `curl http://localhost:8000/health`
- Verify `AI_SERVICE_URL` in `backend/.env` matches AI service port
- Check AI service logs for errors
- Backend will return stub response if AI service is unavailable (for development)

### 11. **Resume upload fails**
**Error:** `Invalid file type`
**Solution:**
- Only PDF (.pdf) and DOCX (.docx) files are supported
- Check file is not corrupted
- Verify file size is under 5MB

### 12. **Authentication: Token expired**
**Solution:**
- Logout and login again
- Tokens expire after 7 days (configurable in `backend/.env`)

### 13. **TypeScript errors in IDE**
**Solution:**
- Run `npm install` in both `frontend/` and `backend/`
- Restart your IDE/editor
- Check `tsconfig.json` files are correct

### 14. **Python: "uvicorn: command not found"**
**Solution:**
```bash
cd ai-service
pip install -r requirements.txt
# Then use: python -m uvicorn app.main:app --reload
```

### 15. **Windows PowerShell: "&&" not recognized**
**Solution:** Use `;` instead of `&&`:
```bash
cd frontend; npm install
```

---

## Verification Checklist

Before reporting issues, verify:

- [ ] All dependencies installed (`npm install` in frontend & backend, `pip install -r requirements.txt` in ai-service)
- [ ] MongoDB is running and accessible
- [ ] All three services are running:
  - [ ] Frontend (port 5173)
  - [ ] Backend (port 4000)
  - [ ] AI Service (port 8000)
- [ ] `.env` file exists in `backend/` directory
- [ ] No port conflicts
- [ ] Browser console shows no errors (F12)

---

## Getting Help

If you encounter an error not listed here:

1. Check browser console (F12) for frontend errors
2. Check terminal logs for backend/AI service errors
3. Verify all services are running and accessible
4. Check network tab in browser DevTools for API call failures

---

## Quick Health Checks

**Backend:**
```bash
curl http://localhost:4000/health
# Should return: {"status":"ok","service":"backend"}
```

**AI Service:**
```bash
curl http://localhost:8000/health
# Should return: {"status":"ok","service":"ai-service"}
```

**Frontend:**
- Open http://localhost:5173
- Should see login/register page

