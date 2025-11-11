# Changes Summary

This document summarizes all the changes made to the Family Tree Builder application.

## Visual and UX Improvements

### 1. Centered First Node
**File:** [app/create-tree/page.module.css](app/create-tree/page.module.css)

- Changed `align-items` from `flex-start` to `center`
- Added `width: 100%` to ensure proper centering
- The first person node now appears in the center of the screen

### 2. Hover-Only Button Labels
**File:** [components/FamilyNode.tsx](components/FamilyNode.tsx)

- Removed visible text labels below/above + buttons
- Added Mantine `Tooltip` component to both buttons
- "Add Parent" tooltip appears on hover (top position)
- "Add Child" tooltip appears on hover (bottom position)
- Cleaner, less cluttered interface

### 3. Add Parent Button Position
**File:** [components/FamilyNode.tsx](components/FamilyNode.tsx)

- Moved button **above** the vertical line (was below)
- Visual order is now: Button → Line → Node Card

### 4. Dynamic Button Positioning
**Files:**
- [components/FamilyNode.tsx](components/FamilyNode.tsx)
- [components/FamilyNode.module.css](components/FamilyNode.module.css)

**Logic:**
- Checks if member has parents/children
- Conditionally applies CSS classes: `hasParents` and `hasChildren`
- When relationships exist, buttons move to the right side using absolute positioning
- Maintains centered position when no relationships exist

**CSS Classes:**
```css
.parentConnection.hasParents {
  position: absolute;
  top: 0;
  right: -60px;
}

.childConnection.hasChildren {
  position: absolute;
  bottom: 0;
  right: -60px;
}
```

### 5. Date of Death Field
**Files:**
- [types/familyTree.ts](types/familyTree.ts:5)
- [components/FamilyNode.tsx](components/FamilyNode.tsx)
- [app/create-tree/page.tsx](app/create-tree/page.tsx)

**Changes:**
- Added `dateOfDeath: Date | null` to `FamilyMember` interface
- Added DateInput field in edit mode
- Updated all member initialization to include `dateOfDeath: null`

### 6. Edit/View Mode Toggle
**File:** [components/FamilyNode.tsx](components/FamilyNode.tsx)

**View Mode (default):**
- Shows name in large, bold text
- Shows date range: "MM-DD-YYYY to MM-DD-YYYY"
- If alive: "MM-DD-YYYY to Present"
- Small edit icon (pencil) in top-right corner

**Edit Mode:**
- Shows input fields for Name, Date of Birth, Date of Death
- "Done" button to return to view mode
- All fields are editable

## Database Integration

### 7. SQLite Database Setup
**File:** [lib/db.ts](lib/db.ts)

**Features:**
- Uses `better-sqlite3` package
- Database file: `data/family-tree.db`
- Automatic directory creation
- Foreign keys enabled
- Three tables with proper relationships

**Schema:**
```sql
-- Family Trees table
CREATE TABLE family_trees (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
)

-- Family Members table
CREATE TABLE family_members (
  id TEXT PRIMARY KEY,
  tree_id TEXT NOT NULL,
  name TEXT NOT NULL,
  date_of_birth TEXT,
  date_of_death TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (tree_id) REFERENCES family_trees(id) ON DELETE CASCADE
)

-- Relationships table (parent-child)
CREATE TABLE relationships (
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
```

**Indexes:**
- `idx_family_members_tree_id` on `family_members(tree_id)`
- `idx_relationships_tree_id` on `relationships(tree_id)`
- `idx_relationships_parent_id` on `relationships(parent_id)`
- `idx_relationships_child_id` on `relationships(child_id)`

### 8. Database Service Layer
**File:** [lib/familyTreeService.ts](lib/familyTreeService.ts)

**Class:** `FamilyTreeService`

**Methods:**
- `saveFamilyTree(familyTree)` - Saves complete tree with all members and relationships
- `getFamilyTree(treeId)` - Retrieves a complete tree with members and relationships
- `getAllFamilyTrees()` - Gets list of all trees (summary only)
- `updateFamilyMember(memberId, updates)` - Updates specific member fields
- `deleteFamilyTree(treeId)` - Deletes entire tree (cascade deletes members/relationships)
- `deleteFamilyMember(memberId)` - Deletes specific member (cascade deletes relationships)
- `deleteRelationship(parentId, childId)` - Deletes a specific relationship

**Features:**
- Transaction-based saves for data consistency
- Automatic date conversion (Date ↔ ISO string)
- Reconstructs parent/child arrays from relationships table
- Finds root member automatically (member with no parents)

### 9. REST API Endpoints
**File:** [app/api/family-tree/route.ts](app/api/family-tree/route.ts)

**GET `/api/family-tree`**
- No query params: Returns all trees (summary)
- `?id={treeId}`: Returns specific tree with all members

**POST `/api/family-tree`**
- Creates or updates complete family tree
- Validates required fields (id, name)
- Saves all members and relationships

**PUT `/api/family-tree?memberId={memberId}`**
- Updates specific family member fields
- Partial updates supported

**DELETE `/api/family-tree`**
- `?treeId={treeId}`: Deletes entire tree
- `?memberId={memberId}`: Deletes specific member

## Files Modified

### New Files Created
1. `lib/db.ts` - Database connection and schema
2. `lib/familyTreeService.ts` - Database service layer
3. `DATABASE_SETUP.md` - Database documentation
4. `CHANGES_SUMMARY.md` - This file

### Files Modified
1. `types/familyTree.ts` - Added `dateOfDeath` field
2. `components/FamilyNode.tsx` - Complete redesign with edit/view modes and dynamic positioning
3. `components/FamilyNode.module.css` - Added styles for dynamic button positioning
4. `app/create-tree/page.tsx` - Updated member initialization with `dateOfDeath`
5. `app/create-tree/page.module.css` - Centered first node
6. `app/api/family-tree/route.ts` - Complete rewrite using database
7. `README.md` - Updated documentation with new features
8. `package.json` - Added database dependencies

### Dependencies Added
- `better-sqlite3` - SQLite database driver
- `@types/better-sqlite3` - TypeScript types for better-sqlite3

## Benefits

### User Experience
- Cleaner interface with hover-only labels
- Intuitive edit/view mode toggle
- Clear visual indication of relationships
- Professional date formatting

### Data Persistence
- Reliable SQLite database storage
- Referential integrity with foreign keys
- Automatic cascade deletes
- Transaction-based saves for consistency

### API Design
- RESTful endpoints following conventions
- Proper HTTP methods (GET, POST, PUT, DELETE)
- Query parameters for flexible operations
- Error handling with appropriate status codes

### Developer Experience
- Type-safe database operations
- Service layer abstraction
- Easy to test and extend
- Well-documented API

## Testing

The application is running at **http://localhost:3000**

To test:
1. Create a new tree
2. Add family members
3. Edit member details (click pencil icon)
4. Add parents and children (observe button repositioning)
5. Save the tree
6. Refresh the page and load the tree to verify persistence

The database file will be created at: `data/family-tree.db`
