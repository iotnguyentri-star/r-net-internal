# 🚀 R Net Internal - Firebase Deployment Guide

## Tổng quan
Ứng dụng của bạn đã được chuyển đổi từ **Apps Script + Google Sheets** sang **Firebase Hosting + Cloud Functions + Firestore**.

---

## 📋 Yêu cầu trước khi triển khai

✅ Firebase CLI đã cài đặt  
✅ Node.js 18+ đã cài đặt  
✅ Git đã cài đặt  
✅ Tài khoản Google (cho Firebase)

---

## 🔑 Bước 1: Tạo Firebase Project

### 1.1 Trên Firebase Console

1. Truy cập https://console.firebase.google.com/
2. Click **"Add project"**
3. Nhập tên: `R-Net-Internal`
4. Chọn quốc gia: **Vietnam**
5. Click **"Create project"**
6. Chờ project khởi tạo xong

### 1.2 Bật Firestore Database

1. Từ Firebase Console, vào **Firestore Database**
2. Click **"Create database"**
3. Chọn **Start in production mode**
4. Chọn vị trí: **Asia-Southeast1 (Singapore)**
5. Click **"Create"**

### 1.3 Bật Firebase Authentication

1. Vào **Authentication**
2. Click **"Get started"**
3. Chọn **Google** provider
4. Bật tùy chọn
5. Thêm email bạn vào **Test users** (nếu project ở test mode)

---

## 🔐 Bước 2: Lấy Firebase Configuration

1. Từ Firebase Console, vào **Project Settings** (biểu tượng bánh xe)
2. Chọn tab **"Your apps"**
3. Click biểu tượng `</>` để thêm Web app
4. Nhập tên: `r-net-internal-web`
5. Copy **Firebase config** (object chứa apiKey, projectId, etc.)
6. Dán vào file `public/app.js`:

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

---

## 🛠️ Bước 3: Cấu hình Firestore Security Rules

1. Từ Firebase Console, vào **Firestore Database** → **Rules**
2. Thay thế rules bằng:

```firestore
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Cho phép người dùng đã xác thực đọc/ghi dữ liệu của họ
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

3. Click **"Publish"**

---

## 📦 Bước 4: Chuẩn bị Code Locally

```bash
cd ~/Desktop/R-Net-Internal-Firebase

# Cài dependencies
npm install
cd functions
npm install
cd ..

# Đăng nhập Firebase
firebase login
```

Khi chạy `firebase login`, trình duyệt sẽ mở lên. Đăng nhập bằng tài khoản Google của bạn.

---

## 🔄 Bước 5: Thiết lập Project ID

Cập nhật file `.firebaserc`:

```json
{
  "projects": {
    "default": "r-net-internal"
  }
}
```

Thay `r-net-internal` bằng **Project ID** của bạn từ Firebase Console.

---

## ⚙️ Bước 6: Deploy Functions

```bash
# Kiểm tra xem tất cả đã sẵn sàng
firebase functions:config:get

# Deploy Cloud Functions
firebase deploy --only functions
```

Chờ deploy hoàn tất. Bạn sẽ thấy URL của function:
```
✓ functions[api]: https://us-central1-r-net-internal.cloudfunctions.net/api
```

Lưu URL này - bạn sẽ cần nó.

---

## 📱 Bước 7: Cập nhật Frontend Config

File `public/app.js` cần biết URL của Cloud Function.

Thêm vào đầu file (sau Firebase config):

```javascript
const API_URL = 'https://us-central1-r-net-internal.cloudfunctions.net/api';

// Override fetch để tự động thêm prefix
const originalFetch = window.fetch;
window.fetch = function(url, options) {
  if (url.startsWith('/api/')) {
    url = API_URL + url;
  }
  return originalFetch.call(this, url, options);
};
```

---

## 🌐 Bước 8: Deploy Hosting

```bash
firebase deploy --only hosting
```

Chờ deploy hoàn tất. URL của ứng dụng sẽ là:
```
Hosting URL: https://r-net-internal.web.app
```

---

## 📊 Bước 9: Migrate dữ liệu từ Google Sheets (tuỳ chọn)

Nếu bạn muốn đưa dữ liệu hiện tại từ Google Sheets sang Firestore:

1. Export dữ liệu từ Google Sheets thành CSV
2. Tạo script Node.js để import vào Firestore:

```javascript
const admin = require('firebase-admin');
admin.initializeApp();
const db = admin.firestore();

// Import data function
// (Chi tiết ở bên dưới)
```

---

## ✅ Bước 10: Kiểm tra Ứng dụng

1. Truy cập URL hosting: `https://r-net-internal.web.app`
2. Click **"Đăng nhập với Google"**
3. Đăng nhập bằng tài khoản của bạn
4. Bạn sẽ thấy dashboard

---

## 🔧 Troubleshooting

### "Unauthorized" khi load dữ liệu
- Kiểm tra Firestore Rules
- Đảm bảo bạn đã đăng nhập

### Cloud Functions không work
- Kiểm tra logs: `firebase functions:log`
- Đảm bảo `API_URL` chính xác trong `app.js`

### CORS errors
- Đã kích hoạt CORS trong `index.js` (dòng `app.use(cors(...))`)
- Kiểm tra origin trong Firebase Console

---

## 📝 Cấu trúc Project

```
R-Net-Internal-Firebase/
├── public/                    # Frontend (Firebase Hosting)
│   ├── index.html            # Main HTML
│   └── app.js                # Frontend code
├── functions/                 # Cloud Functions (Backend)
│   ├── index.js              # Main API
│   └── package.json          # Dependencies
├── firebase.json             # Firebase config
├── .firebaserc               # Project ID
└── DEPLOYMENT_GUIDE.md       # This file
```

---

## 🚀 Lệnh hữu ích

```bash
# Start emulator locally (test trước khi deploy)
firebase emulators:start

# View function logs
firebase functions:log

# Deploy everything
firebase deploy

# Deploy only functions
firebase deploy --only functions

# Deploy only hosting
firebase deploy --only hosting

# Delete project (nếu cần)
firebase projects:list
firebase project:adm delete PROJECT_ID
```

---

## 💡 Tips & Best Practices

1. **Local Testing**: Sử dụng Firebase Emulator để test trước deploy
2. **Firestore Backups**: Bật Cloud Storage backups trong Firebase Console
3. **Monitoring**: Sử dụng Firebase Console để monitor function calls
4. **Scaling**: Firestore tự động scale - không cần lo lắng về traffic
5. **Cost**: Miễn phí tier khá cao. Monitor usage trong Firebase Console

---

## 📞 Hỗ trợ

- Firebase Documentation: https://firebase.google.com/docs
- Cloud Functions: https://firebase.google.com/docs/functions
- Firestore: https://firebase.google.com/docs/firestore

---

## ✨ Tiếp theo?

Sau khi deploy, bạn có thể:

1. **Customize Dashboard**: Chỉnh sửa `public/app.js` để thêm UI
2. **Thêm Features**: Thêm Realtime Database, Cloud Storage, etc.
3. **Performance**: Tối ưu Firestore queries
4. **Security**: Cấp quyền cho users dựa trên roles

---

**Happy coding! 🎉**
