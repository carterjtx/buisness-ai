import fs from 'fs';
import path from 'path';
import { Database } from '@/types';

const DB_PATH = path.join(process.cwd(), 'data', 'db.json');

const defaultDB: Database = {
  users: [],
  assessments: [],
  businessPlans: [],
  expenses: [],
  notifications: [],
  chatMessages: [],
};

function ensureDbExists(): void {
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(DB_PATH, JSON.stringify(defaultDB, null, 2));
  }
}

export function getDB(): Database {
  ensureDbExists();
  const data = fs.readFileSync(DB_PATH, 'utf-8');
  return JSON.parse(data);
}

export function saveDB(db: Database): void {
  ensureDbExists();
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
}

// User operations
export function getUserByEmail(email: string) {
  const db = getDB();
  return db.users.find(u => u.email === email);
}

export function getUserById(id: string) {
  const db = getDB();
  return db.users.find(u => u.id === id);
}

export function createUser(user: Database['users'][0]) {
  const db = getDB();
  db.users.push(user);
  saveDB(db);
  return user;
}

// Assessment operations
export function getAssessmentsByUserId(userId: string) {
  const db = getDB();
  return db.assessments.filter(a => a.userId === userId);
}

export function createAssessment(assessment: Database['assessments'][0]) {
  const db = getDB();
  db.assessments.push(assessment);
  saveDB(db);
  return assessment;
}

// Business Plan operations
export function getBusinessPlansByUserId(userId: string) {
  const db = getDB();
  return db.businessPlans.filter(bp => bp.userId === userId);
}

export function getActiveBusinessPlan(userId: string) {
  const db = getDB();
  return db.businessPlans.find(bp => bp.userId === userId && bp.isActive);
}

export function getBusinessPlanById(id: string) {
  const db = getDB();
  return db.businessPlans.find(bp => bp.id === id);
}

export function createBusinessPlan(plan: Database['businessPlans'][0]) {
  const db = getDB();
  // Deactivate other plans for this user
  db.businessPlans = db.businessPlans.map(bp =>
    bp.userId === plan.userId ? { ...bp, isActive: false } : bp
  );
  db.businessPlans.push(plan);
  saveDB(db);
  return plan;
}

export function updateBusinessPlan(id: string, updates: Partial<Database['businessPlans'][0]>) {
  const db = getDB();
  const index = db.businessPlans.findIndex(bp => bp.id === id);
  if (index !== -1) {
    db.businessPlans[index] = { ...db.businessPlans[index], ...updates };
    saveDB(db);
    return db.businessPlans[index];
  }
  return null;
}

export function updateTask(planId: string, taskId: string, updates: Partial<Database['businessPlans'][0]['tasks'][0]>) {
  const db = getDB();
  const planIndex = db.businessPlans.findIndex(bp => bp.id === planId);
  if (planIndex !== -1) {
    const taskIndex = db.businessPlans[planIndex].tasks.findIndex(t => t.id === taskId);
    if (taskIndex !== -1) {
      db.businessPlans[planIndex].tasks[taskIndex] = {
        ...db.businessPlans[planIndex].tasks[taskIndex],
        ...updates
      };
      saveDB(db);
      return db.businessPlans[planIndex].tasks[taskIndex];
    }
  }
  return null;
}

// Expense operations
export function getExpensesByUserId(userId: string) {
  const db = getDB();
  return db.expenses.filter(e => e.userId === userId);
}

export function getExpensesByPlanId(planId: string) {
  const db = getDB();
  return db.expenses.filter(e => e.businessPlanId === planId);
}

export function createExpense(expense: Database['expenses'][0]) {
  const db = getDB();
  db.expenses.push(expense);
  saveDB(db);
  return expense;
}

export function deleteExpense(id: string) {
  const db = getDB();
  db.expenses = db.expenses.filter(e => e.id !== id);
  saveDB(db);
}

// Notification operations
export function getNotificationsByUserId(userId: string) {
  const db = getDB();
  return db.notifications.filter(n => n.userId === userId);
}

export function createNotification(notification: Database['notifications'][0]) {
  const db = getDB();
  db.notifications.push(notification);
  saveDB(db);
  return notification;
}

export function markNotificationRead(id: string) {
  const db = getDB();
  const index = db.notifications.findIndex(n => n.id === id);
  if (index !== -1) {
    db.notifications[index].read = true;
    saveDB(db);
    return db.notifications[index];
  }
  return null;
}

// Chat operations
export function getChatMessagesByUserId(userId: string) {
  const db = getDB();
  return db.chatMessages.filter(m => m.userId === userId);
}

export function createChatMessage(message: Database['chatMessages'][0]) {
  const db = getDB();
  db.chatMessages.push(message);
  saveDB(db);
  return message;
}
