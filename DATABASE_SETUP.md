# Database Setup and API Documentation

## Overview

The Family Tree application now uses SQLite as its database backend, providing persistent storage for family trees, members, and relationships.

## Database Schema

### Tables

#### 1. `family_trees`
Stores top-level family tree information.

| Column | Type | Description |
|--------|------|-------------|
| id | TEXT | Primary key (UUID) |
| name | TEXT | Tree name |
| created_at | DATETIME | Creation timestamp |
| updated_at | DATETIME | Last update timestamp |

#### 2. `family_members`
Stores individual family member information.

| Column | Type | Description |
|--------|------|-------------|
| id | TEXT | Primary key (UUID) |
| tree_id | TEXT | Foreign key to family_trees |
| name | TEXT | Person's name |
| date_of_birth | TEXT | Birth date (ISO string) |
| date_of_death | TEXT | Death date (ISO string) |
| created_at | DATETIME | Creation timestamp |
| updated_at | DATETIME | Last update timestamp |

#### 3. `relationships`
Stores parent-child relationships between family members.

| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER | Auto-increment primary key |
| tree_id | TEXT | Foreign key to family_trees |
| parent_id | TEXT | Foreign key to family_members |
| child_id | TEXT | Foreign key to family_members |
| created_at | DATETIME | Creation timestamp |

**Constraints:**
- UNIQUE constraint on (parent_id, child_id) to prevent duplicate relationships
- Foreign key constraints with CASCADE DELETE

## API Endpoints

### GET `/api/family-tree`

**Get all trees (summary)**
```bash
GET /api/family-tree
```

Response:
```json
{
  "success": true,
  "trees": [
    {
      "id": "uuid",
      "name": "My Family Tree",
      "created_at": "2025-11-11T12:00:00.000Z",
      "updated_at": "2025-11-11T12:00:00.000Z"
    }
  ]
}
```

**Get specific tree (with all members and relationships)**
```bash
GET /api/family-tree?id={treeId}
```

Response:
```json
{
  "success": true,
  "tree": {
    "id": "uuid",
    "name": "My Family Tree",
    "rootMemberId": "uuid",
    "members": {
      "uuid": {
        "id": "uuid",
        "name": "John Doe",
        "dateOfBirth": "1950-01-15T00:00:00.000Z",
        "dateOfDeath": null,
        "parents": [],
        "children": ["child-uuid"]
      }
    }
  }
}
```

### POST `/api/family-tree`

**Create or update a complete family tree**
```bash
POST /api/family-tree
Content-Type: application/json

{
  "id": "uuid",
  "name": "My Family Tree",
  "rootMemberId": "uuid",
  "members": {
    "uuid": {
      "id": "uuid",
      "name": "John Doe",
      "dateOfBirth": "1950-01-15T00:00:00.000Z",
      "dateOfDeath": null,
      "parents": [],
      "children": []
    }
  }
}
```

Response:
```json
{
  "success": true,
  "tree": { /* echo of the saved tree */ }
}
```

### PUT `/api/family-tree?memberId={memberId}`

**Update a specific family member**
```bash
PUT /api/family-tree?memberId={memberId}
Content-Type: application/json

{
  "name": "Jane Doe",
  "dateOfBirth": "1952-03-20T00:00:00.000Z",
  "dateOfDeath": "2023-06-15T00:00:00.000Z"
}
```

Response:
```json
{
  "success": true,
  "message": "Member updated successfully"
}
```

### DELETE `/api/family-tree`

**Delete an entire family tree**
```bash
DELETE /api/family-tree?treeId={treeId}
```

**Delete a specific family member**
```bash
DELETE /api/family-tree?memberId={memberId}
```

Response:
```json
{
  "success": true,
  "message": "Tree/Member deleted successfully"
}
```

## Database Location

The SQLite database file is stored at:
```
family-tree-app/data/family-tree.db
```

This file is automatically created when the application first runs.

## Service Layer

The `FamilyTreeService` class (located in `lib/familyTreeService.ts`) provides the following methods:

- `saveFamilyTree(familyTree)` - Save complete tree with all members and relationships
- `getFamilyTree(treeId)` - Retrieve a complete tree
- `getAllFamilyTrees()` - Get list of all trees (summary)
- `updateFamilyMember(memberId, updates)` - Update specific member fields
- `deleteFamilyTree(treeId)` - Delete entire tree
- `deleteFamilyMember(memberId)` - Delete specific member
- `deleteRelationship(parentId, childId)` - Delete a relationship

## Benefits of Database Integration

1. **Persistent Storage** - Data survives server restarts
2. **Relational Integrity** - Foreign keys ensure data consistency
3. **Efficient Queries** - Indexed lookups for fast retrieval
4. **Concurrent Access** - SQLite handles multiple connections
5. **Backup-Friendly** - Single database file easy to backup
6. **Scalable** - Can migrate to PostgreSQL/MySQL later if needed

## Testing the API

You can test the API using tools like:
- Browser (for GET requests)
- Postman
- curl
- Thunder Client (VS Code extension)

Example curl command:
```bash
# Get all trees
curl http://localhost:3000/api/family-tree

# Get specific tree
curl http://localhost:3000/api/family-tree?id=your-tree-id

# Save a tree (requires JSON body)
curl -X POST http://localhost:3000/api/family-tree \
  -H "Content-Type: application/json" \
  -d @tree-data.json
```
