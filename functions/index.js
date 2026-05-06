const functions = require('firebase-functions');
const admin = require('firebase-admin');
const express = require('express');
const cors = require('cors');

// Initialize Firebase Admin
admin.initializeApp();
const db = admin.firestore();
const auth = admin.auth();

// Setup Express app
const app = express();
app.use(cors({ origin: true }));
app.use(express.json());

// Middleware: Get current user email
app.use(async (req, res, next) => {
  const token = req.headers.authorization?.split('Bearer ')[1];
  if (token) {
    try {
      const decodedToken = await admin.auth().verifyIdToken(token);
      req.user = decodedToken;
      req.userEmail = decodedToken.email;
    } catch (e) {
      req.user = null;
    }
  } else {
    req.user = null;
  }
  next();
});

// ===== DATA RETRIEVAL =====

// Get current user
app.get('/api/user/current', (req, res) => {
  if (!req.userEmail) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  res.json({ email: req.userEmail });
});

// Get initial data (Users, Projects, Tasks, Teams, Meetings, etc.)
app.get('/api/data/initial', async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];

    const collections = ['Users', 'Projects', 'Tasks', 'Teams', 'Meetings', 'Groups', 'Polls', 'SubmissionForms', 'Announcements', 'DailyCheckIns'];
    const data = {};

    for (const collection of collections) {
      try {
        const snapshot = await db.collection(collection).get();
        data[collection] = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      } catch (e) {
        data[collection] = [];
      }
    }

    // Filter today's check-ins
    data.todayCheckIns = (data.DailyCheckIns || []).filter(c => c.Date === today);

    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get collection data
app.get('/api/data/:collection', async (req, res) => {
  try {
    const { collection } = req.params;
    const snapshot = await db.collection(collection).get();
    const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single item
app.get('/api/:collection/:id', async (req, res) => {
  try {
    const { collection, id } = req.params;
    const doc = await db.collection(collection).doc(id).get();
    if (!doc.exists) {
      return res.status(404).json({ error: 'Not found' });
    }
    res.json({ id: doc.id, ...doc.data() });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ===== DATA CREATION =====

app.post('/api/:collection', async (req, res) => {
  try {
    const { collection } = req.params;
    const item = req.body;

    // Add timestamps
    item.createdAt = admin.firestore.FieldValue.serverTimestamp();
    item.updatedAt = admin.firestore.FieldValue.serverTimestamp();
    if (req.userEmail) item.createdBy = req.userEmail;

    const docRef = await db.collection(collection).add(item);
    res.json({ id: docRef.id, ...item });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ===== DATA UPDATE =====

app.put('/api/:collection/:id', async (req, res) => {
  try {
    const { collection, id } = req.params;
    const item = req.body;

    item.updatedAt = admin.firestore.FieldValue.serverTimestamp();
    if (req.userEmail) item.updatedBy = req.userEmail;

    await db.collection(collection).doc(id).update(item);
    const doc = await db.collection(collection).doc(id).get();
    res.json({ id: doc.id, ...doc.data() });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.patch('/api/:collection/:id', async (req, res) => {
  try {
    const { collection, id } = req.params;
    const item = req.body;

    item.updatedAt = admin.firestore.FieldValue.serverTimestamp();

    await db.collection(collection).doc(id).update(item);
    const doc = await db.collection(collection).doc(id).get();
    res.json({ id: doc.id, ...doc.data() });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ===== DATA DELETE =====

app.delete('/api/:collection/:id', async (req, res) => {
  try {
    const { collection, id } = req.params;
    await db.collection(collection).doc(id).delete();
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ===== SEARCH & QUERY =====

app.post('/api/:collection/search', async (req, res) => {
  try {
    const { collection } = req.params;
    const { field, operator, value } = req.body;

    let query = db.collection(collection);
    query = query.where(field, operator, value);

    const snapshot = await query.get();
    const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ===== BATCH OPERATIONS =====

app.post('/api/batch', async (req, res) => {
  try {
    const { operations } = req.body;
    const batch = db.batch();

    for (const op of operations) {
      const { action, collection, id, data } = op;
      const ref = db.collection(collection).doc(id);

      if (action === 'set') batch.set(ref, data);
      else if (action === 'update') batch.update(ref, data);
      else if (action === 'delete') batch.delete(ref);
    }

    await batch.commit();
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ===== EXPORT & IMPORT =====

app.get('/api/export/:collection', async (req, res) => {
  try {
    const { collection } = req.params;
    const snapshot = await db.collection(collection).get();
    const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename="${collection}-${Date.now()}.json"`);
    res.send(JSON.stringify(data, null, 2));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ===== AUTHENTICATION =====

app.post('/api/auth/verify-token', async (req, res) => {
  try {
    const { token } = req.body;
    const decodedToken = await admin.auth().verifyIdToken(token);
    res.json({ valid: true, email: decodedToken.email });
  } catch (error) {
    res.status(401).json({ valid: false, error: error.message });
  }
});

app.post('/api/auth/create-user', async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

    const { email, password, displayName } = req.body;
    const userRecord = await auth.createUser({
      email,
      password,
      displayName
    });

    res.json({ uid: userRecord.uid, email: userRecord.email });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ===== EXPORT API =====

exports.api = functions.https.onRequest(app);
