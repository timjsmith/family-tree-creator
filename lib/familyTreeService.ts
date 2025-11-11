import db from './db';
import { FamilyTree, FamilyMember } from '@/types/familyTree';

export interface DBFamilyMember {
  id: string;
  tree_id: string;
  name: string;
  date_of_birth: string | null;
  date_of_death: string | null;
}

export interface DBRelationship {
  id: number;
  tree_id: string;
  parent_id: string;
  child_id: string;
}

// Helper to convert date to ISO string or null
function dateToString(date: Date | string | null): string | null {
  if (!date) return null;
  if (typeof date === 'string') return date;
  if (date instanceof Date) return date.toISOString();
  return null;
}

// Helper to convert ISO string to Date or null
function stringToDate(dateStr: string | null): Date | null {
  return dateStr ? new Date(dateStr) : null;
}

export class FamilyTreeService {
  // CREATE - Save a complete family tree
  static saveFamilyTree(familyTree: FamilyTree): void {
    const saveTree = db.transaction(() => {
      // Insert or update family tree
      const treeStmt = db.prepare(`
        INSERT INTO family_trees (id, name, updated_at)
        VALUES (?, ?, CURRENT_TIMESTAMP)
        ON CONFLICT(id) DO UPDATE SET
          name = excluded.name,
          updated_at = CURRENT_TIMESTAMP
      `);
      treeStmt.run(familyTree.id, familyTree.name);

      // Delete existing members and relationships (cascade will handle relationships)
      const deleteMembersStmt = db.prepare('DELETE FROM family_members WHERE tree_id = ?');
      deleteMembersStmt.run(familyTree.id);

      // Insert all members
      const memberStmt = db.prepare(`
        INSERT INTO family_members (id, tree_id, name, date_of_birth, date_of_death)
        VALUES (?, ?, ?, ?, ?)
      `);

      const relationshipStmt = db.prepare(`
        INSERT INTO relationships (tree_id, parent_id, child_id)
        VALUES (?, ?, ?)
      `);

      for (const memberId in familyTree.members) {
        const member = familyTree.members[memberId];
        memberStmt.run(
          member.id,
          familyTree.id,
          member.name,
          dateToString(member.dateOfBirth),
          dateToString(member.dateOfDeath)
        );

        // Insert relationships (parent -> child)
        for (const childId of member.children) {
          try {
            relationshipStmt.run(familyTree.id, member.id, childId);
          } catch (error) {
            // Ignore duplicate relationship errors
          }
        }
      }
    });

    saveTree();
  }

  // READ - Get a specific family tree by ID
  static getFamilyTree(treeId: string): FamilyTree | null {
    const treeRow = db.prepare('SELECT * FROM family_trees WHERE id = ?').get(treeId) as any;

    if (!treeRow) {
      return null;
    }

    // Get all members for this tree
    const memberRows = db.prepare('SELECT * FROM family_members WHERE tree_id = ?').all(treeId) as DBFamilyMember[];

    // Get all relationships for this tree
    const relationshipRows = db.prepare('SELECT * FROM relationships WHERE tree_id = ?').all(treeId) as DBRelationship[];

    // Build members object with relationships
    const members: Record<string, FamilyMember> = {};

    // Initialize all members
    for (const memberRow of memberRows) {
      members[memberRow.id] = {
        id: memberRow.id,
        name: memberRow.name,
        dateOfBirth: stringToDate(memberRow.date_of_birth),
        dateOfDeath: stringToDate(memberRow.date_of_death),
        parents: [],
        children: [],
      };
    }

    // Populate relationships
    for (const rel of relationshipRows) {
      if (members[rel.parent_id]) {
        members[rel.parent_id].children.push(rel.child_id);
      }
      if (members[rel.child_id]) {
        members[rel.child_id].parents.push(rel.parent_id);
      }
    }

    // Find root member (member with no parents)
    let rootMemberId: string | null = null;
    for (const memberId in members) {
      if (members[memberId].parents.length === 0) {
        rootMemberId = memberId;
        break;
      }
    }

    return {
      id: treeRow.id,
      name: treeRow.name,
      members,
      rootMemberId,
    };
  }

  // READ - Get all family trees (summary)
  static getAllFamilyTrees(): Array<{ id: string; name: string; created_at: string; updated_at: string }> {
    const trees = db.prepare('SELECT * FROM family_trees ORDER BY updated_at DESC').all() as any[];
    return trees;
  }

  // UPDATE - Update a specific family member
  static updateFamilyMember(memberId: string, updates: Partial<FamilyMember>): void {
    const fields: string[] = [];
    const values: any[] = [];

    if (updates.name !== undefined) {
      fields.push('name = ?');
      values.push(updates.name);
    }
    if (updates.dateOfBirth !== undefined) {
      fields.push('date_of_birth = ?');
      values.push(dateToString(updates.dateOfBirth));
    }
    if (updates.dateOfDeath !== undefined) {
      fields.push('date_of_death = ?');
      values.push(dateToString(updates.dateOfDeath));
    }

    if (fields.length > 0) {
      fields.push('updated_at = CURRENT_TIMESTAMP');
      values.push(memberId);

      const sql = `UPDATE family_members SET ${fields.join(', ')} WHERE id = ?`;
      db.prepare(sql).run(...values);
    }
  }

  // DELETE - Delete a family tree
  static deleteFamilyTree(treeId: string): void {
    db.prepare('DELETE FROM family_trees WHERE id = ?').run(treeId);
  }

  // DELETE - Delete a family member
  static deleteFamilyMember(memberId: string): void {
    db.prepare('DELETE FROM family_members WHERE id = ?').run(memberId);
  }

  // DELETE - Delete a relationship
  static deleteRelationship(parentId: string, childId: string): void {
    db.prepare('DELETE FROM relationships WHERE parent_id = ? AND child_id = ?').run(parentId, childId);
  }
}
