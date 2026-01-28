// User types
export interface User {
  id: string;
  email: string;
  name: string;
  password: string;
  createdAt: string;
}

// Assessment types
export interface AssessmentAnswers {
  hobbies: string[];
  skills: string[];
  weeklyHours: number;
  budgetRange: string;
  riskTolerance: 'low' | 'medium' | 'high';
  workStyle: string[];
}

export interface Assessment {
  id: string;
  userId: string;
  answers: AssessmentAnswers;
  createdAt: string;
}

// Business Plan types
export interface Task {
  id: string;
  week: number;
  title: string;
  description: string;
  completed: boolean;
  dueDate: string;
  resources: Resource[];
}

export interface Resource {
  title: string;
  url: string;
  type: 'article' | 'video' | 'template' | 'tool';
}

export interface Competitor {
  name: string;
  description: string;
  website?: string;
  strengths: string[];
  weaknesses: string[];
}

export interface BusinessPlan {
  id: string;
  userId: string;
  assessmentId: string;
  businessName: string;
  businessIdea: string;
  whyItFits: string;
  executiveSummary: string;
  targetMarket: string;
  revenueModel: string[];
  startupCosts: {
    category: string;
    estimatedAmount: number;
  }[];
  totalEstimatedCost: number;
  tasks: Task[];
  challenges: {
    challenge: string;
    solution: string;
  }[];
  competitors: Competitor[];
  isActive: boolean;
  createdAt: string;
}

// Expense types
export interface Expense {
  id: string;
  userId: string;
  businessPlanId: string;
  category: string;
  description: string;
  amount: number;
  date: string;
  createdAt: string;
}

// Notification types
export interface Notification {
  id: string;
  userId: string;
  taskId: string;
  message: string;
  read: boolean;
  createdAt: string;
}

// Chat types
export interface ChatMessage {
  id: string;
  userId: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
}

// Database structure
export interface Database {
  users: User[];
  assessments: Assessment[];
  businessPlans: BusinessPlan[];
  expenses: Expense[];
  notifications: Notification[];
  chatMessages: ChatMessage[];
}
