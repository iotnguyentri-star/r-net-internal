# R Net Internal - Firebase Edition

## 📖 Giới thiệu

**R Net Internal** là một ứng dụng quản lý nội bộ được chuyển đổi từ **Google Apps Script + Sheets** sang **Firebase + Cloud Functions + Firestore**.

### Tính năng
- 🔐 Xác thực qua Google
- 👥 Hệ thống 3 vai trò (Cap / Up / Member)
- 📋 Quản lý Dự án, Nhiệm vụ, Cuộc họp
- 👤 Quản lý Người dùng & Teams
- 📊 Dashboard thống kê
- 🎨 Giao diện Dark Mode (Tailwind CSS)

---

## 🛠️ Tech Stack

| Lớp | Công nghệ |
|-----|-----------|
| **Frontend** | HTML5, Vanilla JS, Tailwind CSS |
| **Backend** | Cloud Functions (Node.js 18) |
| **Database** | Firestore |
| **Authentication** | Firebase Auth |
| **Hosting** | Firebase Hosting |

---

## 📋 Yêu cầu

- Node.js 18+
- npm hoặc yarn
- Firebase CLI
- Tài khoản Google (cho Firebase)

---

## 🚀 Bắt đầu nhanh

### 1. Clone/Download project

```bash
cd ~/Desktop/R-Net-Internal-Firebase
```

### 2. Cài dependencies

```bash
npm install
cd functions && npm install && cd ..
```

### 3. Đăng nhập Firebase

```bash
firebase login
```

### 4. Deploy

```bash
firebase deploy
```

### 5. Truy cập

Ứng dụng sẽ có sẵn tại URL trong Firebase Hosting.

---

## 📁 Cấu trúc

```
R-Net-Internal-Firebase/
├── public/
│   ├── index.html          # Main HTML file
│   └── app.js              # Frontend app logic
├── functions/
│   ├── index.js            # Cloud Functions API
│   └── package.json        # Dependencies
├── firebase.json           # Firebase config
├── .firebaserc             # Project ID
├── README.md               # This file
└── DEPLOYMENT_GUIDE.md     # Detailed deployment guide
```

---

## 🔄 Database Schema

### Collections trong Firestore

```
Users/
├── UserID
├── Name
├── Email
├── Role (Cap/Up/Member)
└── ...

Teams/
├── TeamID
├── Name
├── LeaderID
└── ...

Projects/
├── ProjectID
├── Name
├── Status
├── ManagerID
└── ...

Tasks/
├── TaskID
├── Title
├── ProjectID
├── AssignedToUserIDs
└── ...

Meetings/
├── MeetingID
├── Title
├── Date
└── ...

(Và nhiều collection khác...)
```

---

## 🔗 API Endpoints

### Authentication
- `POST /api/auth/verify-token` - Xác minh token
- `POST /api/auth/create-user` - Tạo user mới

### Data Operations
- `GET /api/data/initial` - Lấy toàn bộ dữ liệu
- `GET /api/data/{collection}` - Lấy collection
- `GET /api/{collection}/{id}` - Lấy item
- `POST /api/{collection}` - Tạo item
- `PUT /api/{collection}/{id}` - Cập nhật item
- `DELETE /api/{collection}/{id}` - Xoá item
- `POST /api/batch` - Batch operations

### Export
- `GET /api/export/{collection}` - Export collection as JSON

---

## 🔐 Firestore Security

Project sử dụng rules:
```firestore
allow read, write: if request.auth != null;
```

**Lưu ý**: Đây là basic rules. Bạn nên tùy chỉnh dựa trên business logic của bạn.

---

## 🛠️ Development

### Local Testing với Emulator

```bash
# Bắt đầu Firebase Emulator
firebase emulators:start

# Trong another terminal
firebase deploy --only functions
```

### View Logs

```bash
firebase functions:log
```

---

## 📊 Monitoring

### Firebase Console
- https://console.firebase.google.com
- Monitor function calls, Firestore usage
- View error logs
- Manage users

---

## 🚀 Deployment Checklist

- [ ] Firebase project tạo
- [ ] Firestore Database bật
- [ ] Firebase Authentication bật (Google provider)
- [ ] Firestore Security Rules cập nhật
- [ ] Firebase config thêm vào `app.js`
- [ ] Cloud Functions deploy
- [ ] Firebase Hosting deploy
- [ ] Test login
- [ ] Test data load
- [ ] Monitor logs

---

## 💡 Tùy chỉnh

### Thay đổi giao diện
- Edit `public/index.html` - Structure
- Tailwind config trong `<head>` của HTML

### Thêm API endpoints
- Edit `functions/index.js`
- Thêm route mới
- Deploy: `firebase deploy --only functions`

### Thêm Firestore collections
- Tạo collection trong Firebase Console
- Hoặc thêm qua Cloud Functions code

---

## ⚠️ Important Notes

1. **API Key Security**: Firebase config ở client side - không cần lo vì có Firestore Rules
2. **Firestore Costs**: Miễn phí tier khá cao, nhưng monitor usage
3. **Cold Starts**: Cloud Functions có thể slow lần đầu - normal
4. **CORS**: Đã kích hoạt trong functions - không cần lo

---

## 🆘 Troubleshooting

### "Unauthorized" errors
```javascript
// Check Firebase Auth state
firebase.auth().onAuthStateChanged(user => {
  console.log('User:', user);
});
```

### Functions not responding
```bash
# View logs
firebase functions:log

# Redeploy
firebase deploy --only functions
```

### Firestore Rules blocking access
- Check Firestore Rules tab
- Ensure rules allow authenticated users
- Test with Firebase Console

---

## 📚 Resources

- [Firebase Docs](https://firebase.google.com/docs)
- [Cloud Functions](https://firebase.google.com/docs/functions)
- [Firestore](https://firebase.google.com/docs/firestore)
- [Firebase CLI](https://firebase.google.com/docs/cli)

---

## 👤 Author

Migrated from Google Apps Script to Firebase

---

## 📝 License

Internal use only

---

**Last Updated**: May 2026
