export type Category = 'medical' | 'food' | 'water' | 'shelter' | 'rescue' | 'other';
export type SyncState = 'pending' | 'syncing' | 'synced' | 'failed';
export type ReportStatus = 'submitted' | 'under_review' | 'assigned' | 'resolved';

export interface AiSuggestion {
  category: Category;
  priority: 'low' | 'medium' | 'high' | 'critical';
  summary: string;
  source: 'ON_DEVICE' | 'IN_CLOUD';
  disclaimer: 'AI suggestion only. Not a verified rescue decision.';
}

export interface LocalReport {
  id: string; // client UUID, reused as Firestore doc id (duplicate protection)
  uid: string;
  category: Category;
  description: string;
  location: string;
  affectedPeople: number;
  assistance: string;
  contact?: string;
  createdAt: number;
  updatedAt: number;
  ai?: AiSuggestion;
  sync: SyncState;
  retries: number;
  status?: ReportStatus; // set only after server confirmation
}
