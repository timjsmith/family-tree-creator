# Family Tree Builder

A Next.js web application for creating and managing family trees, built with Mantine UI components.

## Features

- Create family trees with multiple members
- Add parents and children to any family member
- Track names, dates of birth, and dates of death
- Visual tree structure with connecting lines between related members
- Edit mode with inline editing for member details
- View mode displaying name and date range (DOB to DOD or Present)
- Buttons aligned to the right when relationships exist
- Persistent SQLite database storage
- Full REST API (GET, POST, PUT, DELETE)

## Getting Started

### Prerequisites

- Node.js 18+ installed
- npm or yarn package manager

### Installation

1. Navigate to the project directory:
```bash
cd family-tree-app
```

2. Install dependencies (already done):
```bash
npm install
```

### Running the Application

Start the development server:
```bash
npm run dev
```

Open your browser and navigate to [http://localhost:3000](http://localhost:3000)

### Building for Production

```bash
npm run build
npm start
```

## Project Structure

```
family-tree-app/
├── app/
│   ├── api/
│   │   └── family-tree/
│   │       └── route.ts          # REST API routes (GET, POST, PUT, DELETE)
│   ├── create-tree/
│   │   ├── page.tsx               # Tree builder page
│   │   └── page.module.css        # Tree builder styles
│   ├── layout.tsx                 # Root layout with Mantine provider
│   ├── page.tsx                   # Home page
│   └── globals.css                # Global styles
├── components/
│   ├── Header.tsx                 # Header component
│   ├── Header.module.css
│   ├── FamilyNode.tsx            # Individual family member node
│   └── FamilyNode.module.css
├── lib/
│   ├── db.ts                      # SQLite database connection & schema
│   └── familyTreeService.ts      # Database service layer
├── types/
│   └── familyTree.ts             # TypeScript interfaces
└── data/                          # Auto-generated database storage
    └── family-tree.db            # SQLite database file
```

## How to Use

1. Click "Create New Tree" from the home page
2. The first person node will be centered on the screen
3. Click the edit icon (pencil) to enter edit mode
4. Enter the person's name, date of birth, and optionally date of death
5. Click "Done" to exit edit mode - the display will show:
   - Name in large text
   - Date range (e.g., "01-15-1950 to 06-20-2020" or "01-15-1950 to Present")
6. Hover over the blue "+" button above to add a parent
7. Hover over the green "+" button below to add a child
8. When relationships exist, the + buttons move to the right side
9. Visual lines connect parent-child relationships
10. Click "Save Tree" to persist your family tree to the database

## Technologies Used

- **Next.js 16** - React framework with App Router
- **TypeScript** - Type-safe development
- **Mantine UI 7** - Component library
- **Tabler Icons** - Icon set
- **SQLite** (better-sqlite3) - Embedded database
- **Node.js** - Backend API with REST endpoints

## Database

The application uses SQLite for persistent storage:
- Database file: `data/family-tree.db`
- Three tables: `family_trees`, `family_members`, `relationships`
- Foreign key constraints ensure referential integrity
- Cascade deletes handle cleanup automatically

For detailed database documentation, see [DATABASE_SETUP.md](DATABASE_SETUP.md)

## API Documentation

### Endpoints

- **GET** `/api/family-tree` - Get all trees (summary)
- **GET** `/api/family-tree?id={treeId}` - Get specific tree with all members
- **POST** `/api/family-tree` - Create or update complete tree
- **PUT** `/api/family-tree?memberId={memberId}` - Update specific member
- **DELETE** `/api/family-tree?treeId={treeId}` - Delete entire tree
- **DELETE** `/api/family-tree?memberId={memberId}` - Delete specific member

For full API documentation with examples, see [DATABASE_SETUP.md](DATABASE_SETUP.md)

## Notes

- Trees are stored in a SQLite database (`data/family-tree.db`)
- The database file is automatically created on first run
- The tree visualization supports multiple parents and children per member
- Data persists between server restarts
- For production, consider migrating to PostgreSQL or another production database
