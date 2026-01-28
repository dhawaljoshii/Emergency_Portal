import fs from 'fs';
import path from 'path';

const DB_PATH = path.join(process.cwd(), 'data', 'db.json');

// Read database
export function readDB() {
  try {
    const data = fs.readFileSync(DB_PATH, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading database:', error);
    return null;
  }
}

// Write to database
export function writeDB(data) {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
    return true;
  } catch (error) {
    console.error('Error writing to database:', error);
    return false;
  }
}

// User functions
export function findUserByEmail(email) {
  const db = readDB();
  return db?.users?.find(user => user.email === email) || null;
}

export function findUserById(id) {
  const db = readDB();
  return db?.users?.find(user => user.id === id) || null;
}

export function getAllUsers(role = null) {
  const db = readDB();
  if (!db?.users) return [];
  return role ? db.users.filter(user => user.role === role) : db.users;
}

export function createUser(userData) {
  const db = readDB();
  const newUser = {
    id: `${userData.role.substring(0, 3)}${Date.now()}`,
    ...userData,
    createdAt: new Date().toISOString()
  };
  db.users.push(newUser);
  writeDB(db);
  return newUser;
}

// Emergency functions
export function getAllEmergencies(status = null) {
  const db = readDB();
  if (!db?.emergencies) return [];
  return status ? db.emergencies.filter(e => e.status === status) : db.emergencies;
}

export function getEmergencyById(id) {
  const db = readDB();
  return db?.emergencies?.find(e => e.id === id) || null;
}

export function createEmergency(emergencyData) {
  const db = readDB();
  const newEmergency = {
    id: `emg${Date.now()}`,
    ...emergencyData,
    status: 'active',
    reportedAt: new Date().toISOString(),
    updates: []
  };
  db.emergencies.push(newEmergency);
  writeDB(db);
  return newEmergency;
}

export function updateEmergency(id, updates) {
  const db = readDB();
  const index = db.emergencies.findIndex(e => e.id === id);
  if (index === -1) return null;
  
  db.emergencies[index] = { ...db.emergencies[index], ...updates };
  writeDB(db);
  return db.emergencies[index];
}

export function addEmergencyUpdate(id, update, userId) {
  const db = readDB();
  const index = db.emergencies.findIndex(e => e.id === id);
  if (index === -1) return null;
  
  db.emergencies[index].updates.push({
    time: new Date().toISOString(),
    message: update,
    by: userId
  });
  writeDB(db);
  return db.emergencies[index];
}

// Notification functions
export function getAllNotifications(targetAudience = null) {
  const db = readDB();
  if (!db?.notifications) return [];
  if (!targetAudience) return db.notifications;
  return db.notifications.filter(n => 
    n.targetAudience === 'all' || n.targetAudience === targetAudience
  );
}

export function createNotification(notificationData) {
  const db = readDB();
  const newNotification = {
    id: `notif${Date.now()}`,
    ...notificationData,
    createdAt: new Date().toISOString(),
    read: []
  };
  db.notifications.push(newNotification);
  writeDB(db);
  return newNotification;
}

export function markNotificationRead(notificationId, userId) {
  const db = readDB();
  const notification = db.notifications.find(n => n.id === notificationId);
  if (notification && !notification.read.includes(userId)) {
    notification.read.push(userId);
    writeDB(db);
  }
  return notification;
}

// Resource functions
export function getAllResources() {
  const db = readDB();
  return db?.resources || [];
}

// Emergency contacts
export function getEmergencyContacts() {
  const db = readDB();
  return db?.emergencyContacts || [];
}

// Drills
export function getAllDrills() {
  const db = readDB();
  return db?.drills || [];
}

export function createDrill(drillData) {
  const db = readDB();
  const newDrill = {
    id: `drill${Date.now()}`,
    ...drillData,
    status: 'scheduled',
    attendees: [],
    notes: ''
  };
  db.drills.push(newDrill);
  writeDB(db);
  return newDrill;
}
