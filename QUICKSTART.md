# ⚡ Quick Start Guide - Notes App

## 🎯 30-Second Setup

### Terminal 1 - Backend Server
```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python app.py
```

### Terminal 2 - Frontend Server  
```bash
cd frontend
python -m http.server 8000
```

### Open Browser
Go to: **http://localhost:8000** 🎉

---

## 📝 What You Can Do

### ✅ Create a Note
1. Enter a title (2-100 characters)
2. Enter content (5-1000 characters)
3. Click "Add Note"
4. Watch the note appear instantly!

### ✅ View Notes
- All notes display in a responsive grid
- Shows title, content preview, and timestamp
- Newest notes appear first

### ✅ Delete Notes
1. Click the delete button on any note
2. Confirm deletion
3. Note disappears immediately

### ✅ See Note Counter
- Badge shows total number of notes
- Updates automatically

---

## 🛠️ Troubleshooting

### Backend won't start?
- Check Python: `python --version`
- Check venv activated
- Port 5000 available: Try different port in app.py

### Frontend can't connect?
- Backend running on http://localhost:5000?
- Try refreshing page
- Check browser console (F12) for errors

### Notes disappear on refresh?
- That's normal! Data is in-memory
- Add database to persist data

---

## 📚 File Locations

- **Backend API**: [backend/app.py](backend/app.py)
- **Frontend HTML**: [frontend/index.html](frontend/index.html)
- **Frontend Styling**: [frontend/style.css](frontend/style.css)
- **Frontend Logic**: [frontend/script.js](frontend/script.js)
- **Full Docs**: [README.md](README.md)
- **Submission Info**: [SUBMISSION.md](SUBMISSION.md)

---

## 🚀 Next Steps

1. **Customize Colors** → Edit CSS variables in style.css
2. **Add Database** → Replace in-memory array with SQLite/MongoDB
3. **Deploy Backend** → Use Heroku or AWS
4. **Deploy Frontend** → Use GitHub Pages or Netlify
5. **Add Features** → Edit notes, categories, search, etc.

---

**Ready to test?** Run the commands above and start taking notes! ✨
