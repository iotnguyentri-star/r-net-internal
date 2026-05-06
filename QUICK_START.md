# 🚀 R Net Internal - Bắt đầu nhanh

## ✅ Đã hoàn tất

✓ Chuyển đổi từ Apps Script sang Cloud Functions  
✓ Cấu trúc Firebase setup  
✓ Frontend HTML/JS  
✓ API backend hoàn chỉnh  
✓ Migration tools  
✓ Documentation  

---

## ⏭️ Các bước tiếp theo (5 phút)

### 1️⃣ Tạo Firebase Project

```bash
# Truy cập: https://console.firebase.google.com
# Click "Add project"
# Nhập tên: R-Net-Internal
# Chọn quốc gia: Vietnam
# Chờ tạo xong
```

### 2️⃣ Lấy Firebase Config

**Trong Firebase Console:**
1. Project Settings (⚙️)
2. Your apps
3. Click `</>` để thêm Web app
4. Nhập tên: r-net-internal-web
5. Copy config object

**Dán vào `public/app.js`:**
```javascript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};
```

### 3️⃣ Bật Firestore

**Trong Firebase Console:**
1. Firestore Database
2. Create database
3. Production mode
4. Asia-Southeast1 (Singapore)

### 4️⃣ Bật Firebase Auth (Google)

**Trong Firebase Console:**
1. Authentication
2. Get started
3. Google provider
4. Enable

### 5️⃣ Cập nhật Firestore Rules

**Trong Firebase Console → Firestore → Rules:**

```firestore
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

### 6️⃣ Deploy

```bash
cd ~/Desktop/R-Net-Internal-Firebase

# Đăng nhập
firebase login

# Cập nhật Project ID trong .firebaserc
# (lấy từ Firebase Console)

# Deploy
firebase deploy
```

### 7️⃣ Kiểm tra

```
Hosting URL: https://r-net-internal.web.app
Cloud Functions: https://us-central1-r-net-internal.cloudfunctions.net/api
```

---

## 📂 Cấu trúc Project

```
R-Net-Internal-Firebase/
├── 📂 public/              ← Frontend (HTML/JS/CSS)
│   ├── index.html          ← Main page
│   └── app.js              ← App logic
├── 📂 functions/           ← Backend (Node.js)
│   ├── index.js            ← API endpoints
│   ├── migrate-data.js     ← Migration tool
│   └── package.json
├── 🔧 firebase.json        ← Firebase config
├── 🔧 .firebaserc          ← Project ID
├── 📖 README.md
├── 📖 DEPLOYMENT_GUIDE.md
└── 📖 QUICK_START.md       ← This file
```

---

## 🛠️ Hữu ích

### View Logs
```bash
firebase functions:log
```

### Local Testing
```bash
firebase emulators:start
```

### Export Data
```bash
cd functions
node migrate-data.js export data.json
```

### Import Sample Data
```bash
cd functions
node migrate-data.js sample
```

---

## ⚡ Kiến trúc

```
┌─────────────┐
│   Browser   │ (HTML + Vanilla JS)
└──────┬──────┘
       │ (Firebase SDK)
       │
       ├─────────────────────────┐
       │                         │
┌──────▼────────┐    ┌──────────▼────┐
│ Firebase Auth │    │  Firestore    │
│  (Google)     │    │  (Database)   │
└───────────────┘    └───────────────┘
       │
       │ (HTTP Calls)
       │
┌──────▼────────────────────────┐
│   Cloud Functions (API)        │
│   - GET /api/data/*            │
│   - POST /api/{collection}     │
│   - PUT /api/{collection}/{id} │
│   - DELETE /api/{collection}   │
└────────────────────────────────┘
```

---

## 🎯 Test Checklist

Sau khi deploy, test:

- [ ] Truy cập URL hosting
- [ ] Nhấn "Đăng nhập với Google"
- [ ] Kiểm tra console không có error
- [ ] Thấy Dashboard
- [ ] Dữ liệu load thành công
- [ ] View logs: `firebase functions:log`

---

## 💡 Troubleshooting nhanh

| Vấn đề | Giải pháp |
|--------|----------|
| "Unauthorized" | Kiểm tra Firestore Rules |
| API không work | Chạy `firebase functions:log` |
| CORS error | Rules đã cấu hình (xem trên) |
| Data không load | Kiểm tra Firestore có collection? |

---

## 🎓 Tiếp theo (Optional)

1. **Customize Dashboard**: Chỉnh `public/app.js`
2. **Add Features**: Thêm search, filters, exports
3. **Improve UI**: Thêm components, animations
4. **Set Roles**: Implement 3-role system (Cap/Up/Member)
5. **Monitor**: Setup Firebase monitoring

---

## 📞 Cần help?

- 📖 **DEPLOYMENT_GUIDE.md** - Chi tiết từng bước
- 📖 **README.md** - Tổng quan project
- 🔗 **Firebase Docs**: https://firebase.google.com/docs

---

**Bạn đã sẵn sàng deploy! 🎉**

Khi hoàn tất, chạy:
```bash
cd ~/Desktop/R-Net-Internal-Firebase
firebase deploy
```

Sau ~5-10 phút, ứng dụng của bạn sẽ live trên Firebase! 🚀
