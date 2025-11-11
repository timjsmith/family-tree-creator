import Database from 'better-sqlite3';
import path from 'path';
import { existsSync, mkdirSync } from 'fs';

const dbDir = path.join(process.cwd(), 'data');
const dbPath = path.join(dbDir, 'family-tree.db');

// Ensure data directory exists
if (!existsSync(dbDir)) {
  mkdirSync(dbDir, { recursive: true });
}

// Create database connection
const db = new Database(dbPath);

// Enable foreign keys
db.pragma('foreign_keys = ON');

// Initialize database schema
export function initializeDatabase() {
  // Create FamilyTrees table
  db.exec(`
    CREATE TABLE IF NOT EXISTS family_trees (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Create FamilyMembers table
  db.exec(`
    CREATE TABLE IF NOT EXISTS family_members (
      id TEXT PRIMARY KEY,
      tree_id TEXT NOT NULL,
      name TEXT NOT NULL,
      date_of_birth TEXT,
      date_of_death TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (tree_id) REFERENCES family_trees(id) ON DELETE CASCADE
    )
  `);

  // Create Relationships table (parent-child relationships)
  db.exec(`
    CREATE TABLE IF NOT EXISTS relationships (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tree_id TEXT NOT NULL,
      parent_id TEXT NOT NULL,
      child_id TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (tree_id) REFERENCES family_trees(id) ON DELETE CASCADE,
      FOREIGN KEY (parent_id) REFERENCES family_members(id) ON DELETE CASCADE,
      FOREIGN KEY (child_id) REFERENCES family_members(id) ON DELETE CASCADE,
      UNIQUE(parent_id, child_id)
    )
  `);

  // Create indexes for better performance
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_family_members_tree_id ON family_members(tree_id);
    CREATE INDEX IF NOT EXISTS idx_relationships_tree_id ON relationships(tree_id);
    CREATE INDEX IF NOT EXISTS idx_relationships_parent_id ON relationships(parent_id);
    CREATE INDEX IF NOT EXISTS idx_relationships_child_id ON relationships(child_id);
  `);
}

// Initialize the database
initializeDatabase();

export default db;
