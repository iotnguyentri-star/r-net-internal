/**
 * Migration Script: Google Sheets → Firestore
 *
 * Usage:
 * 1. Thay SPREADSHEET_ID bằng ID của Google Sheets của bạn
 * 2. Chạy: node migrate-data.js
 */

const admin = require('firebase-admin');
const fs = require('fs');
const path = require('path');

// Initialize Firebase
admin.initializeApp({
  credential: admin.credential.applicationDefault(),
  projectId: process.env.GCLOUD_PROJECT || 'r-net-internal'
});

const db = admin.firestore();

// ===== CẤU HÌNH =====

const SPREADSHEET_ID = 'YOUR_SPREADSHEET_ID'; // ← Thay bằng ID thực

// Map giữa tên sheet và Firestore collection
const SHEET_TO_COLLECTION = {
  'Users': 'Users',
  'Teams': 'Teams',
  'Projects': 'Projects',
  'Tasks': 'Tasks',
  'Meetings': 'Meetings',
  'Groups': 'Groups',
  'Announcements': 'Announcements',
  'DailyCheckIns': 'DailyCheckIns',
  'Polls': 'Polls',
  'SubmissionForms': 'SubmissionForms'
};

// ===== HỖ TRỢ =====

async function importFromJSON(jsonFile) {
  console.log(`📂 Importing from: ${jsonFile}`);

  const rawData = fs.readFileSync(jsonFile, 'utf-8');
  const data = JSON.parse(rawData);

  for (const [collection, items] of Object.entries(data)) {
    if (!Array.isArray(items)) continue;

    console.log(`\n📌 Importing ${collection} (${items.length} items)...`);

    let successCount = 0;
    let errorCount = 0;

    for (const item of items) {
      try {
        const id = item.id || item.ID || `${collection}_${Date.now()}_${Math.random()}`;
        delete item.id;

        await db.collection(collection).doc(id).set(item);
        successCount++;
      } catch (error) {
        errorCount++;
        console.error(`  ❌ Error importing item:`, error.message);
      }
    }

    console.log(`  ✅ Success: ${successCount}, ❌ Errors: ${errorCount}`);
  }

  console.log(`\n✨ Migration completed!`);
}

async function exportToJSON(outputFile = 'exported-data.json') {
  console.log(`💾 Exporting Firestore to: ${outputFile}`);

  const allData = {};

  for (const [sheetName, collectionName] of Object.entries(SHEET_TO_COLLECTION)) {
    try {
      const snapshot = await db.collection(collectionName).get();
      const items = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));

      allData[collectionName] = items;
      console.log(`  📌 ${collectionName}: ${items.length} documents`);
    } catch (error) {
      console.error(`  ❌ Error exporting ${collectionName}:`, error.message);
    }
  }

  fs.writeFileSync(outputFile, JSON.stringify(allData, null, 2));
  console.log(`\n✅ Exported to ${outputFile}`);
}

async function importSampleData() {
  console.log('📊 Creating sample data...\n');

  const sampleData = {
    Users: [
      {
        UserID: 'user_001',
        Name: 'Admin User',
        Email: 'admin@example.com',
        Role: 'Cap',
        Avatar: 'https://via.placeholder.com/150',
        RegisteredAt: new Date().toISOString().split('T')[0]
      },
      {
        UserID: 'user_002',
        Name: 'Team Lead',
        Email: 'lead@example.com',
        Role: 'Up',
        Avatar: 'https://via.placeholder.com/150',
        RegisteredAt: new Date().toISOString().split('T')[0]
      }
    ],
    Teams: [
      {
        TeamID: 'team_001',
        Name: 'Engineering',
        LeaderID: 'user_002',
        CreatedAt: new Date().toISOString()
      }
    ],
    Projects: [
      {
        ProjectID: 'proj_001',
        Name: 'R Net Internal Portal',
        Status: 'In Progress',
        ManagerID: 'user_002',
        TeamID: 'team_001',
        CreatedAt: new Date().toISOString()
      }
    ]
  };

  for (const [collection, items] of Object.entries(sampleData)) {
    for (const item of items) {
      const id = item[Object.keys(item)[0]]; // Use first field as ID
      await db.collection(collection).doc(id).set(item);
      console.log(`  ✅ Created: ${collection}/${id}`);
    }
  }

  console.log(`\n✨ Sample data created!`);
}

async function clearAllCollections() {
  console.log('⚠️  Clearing all collections...\n');

  for (const collectionName of Object.values(SHEET_TO_COLLECTION)) {
    const snapshot = await db.collection(collectionName).get();
    const batch = db.batch();

    let count = 0;
    snapshot.docs.forEach(doc => {
      batch.delete(doc.ref);
      count++;
    });

    if (count > 0) {
      await batch.commit();
      console.log(`  ✅ Deleted ${count} documents from ${collectionName}`);
    }
  }

  console.log(`\n✨ All collections cleared!`);
}

// ===== MAIN =====

async function main() {
  const command = process.argv[2];

  console.log(`
╔════════════════════════════════════════════════════════════╗
║       R Net Internal - Firestore Migration Tool           ║
╚════════════════════════════════════════════════════════════╝
  `);

  try {
    switch (command) {
      case 'sample':
        await importSampleData();
        break;

      case 'export':
        const outputFile = process.argv[3] || 'exported-data.json';
        await exportToJSON(outputFile);
        break;

      case 'import':
        const jsonFile = process.argv[3];
        if (!jsonFile) {
          console.error('❌ Usage: node migrate-data.js import <json-file>');
          process.exit(1);
        }
        await importFromJSON(jsonFile);
        break;

      case 'clear':
        if (process.argv[3] !== '--confirm') {
          console.log('⚠️  This will delete ALL data from Firestore.');
          console.log('Run with --confirm to proceed: node migrate-data.js clear --confirm');
          process.exit(1);
        }
        await clearAllCollections();
        break;

      default:
        console.log(`
Usage:
  node migrate-data.js sample           # Import sample data
  node migrate-data.js export           # Export Firestore to JSON
  node migrate-data.js import <file>    # Import from JSON file
  node migrate-data.js clear --confirm  # Clear all collections

Examples:
  node migrate-data.js sample
  node migrate-data.js export exported-data.json
  node migrate-data.js import data.json
        `);
    }

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

main();
