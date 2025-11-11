# Quick Start Guide

## Your Family Tree Builder is Ready!

The development server is already running at:
**http://localhost:3000**

## What You Have

### Pages
1. **Home Page** (`/`) - Welcome page with a button to create a new tree
2. **Create Tree Page** (`/create-tree`) - Interactive family tree builder

### Key Features Implemented

#### 1. Header Component
- Always visible at the top
- Navigation to home page (click the title)
- "Create New Tree" button

#### 2. Family Node Component
- Input field for name
- Date picker for Date of Birth
- Visual card with shadow and border
- Connected with vertical lines

#### 3. Parent/Child Management
- Blue "+" button above each node to add a parent
- Green "+" button below each node to add a child
- Visual connection lines between nodes
- Support for multiple parents and children

#### 4. Save Functionality
- Green "Save Tree" button on the create tree page
- Saves to a local JSON file (data/family-trees.json)
- API endpoint at `/api/family-tree`

### How to Use

1. Open **http://localhost:3000** in your browser
2. Click "Create New Tree"
3. Fill in the first person's details:
   - Enter their name
   - Select their date of birth
4. Add parents:
   - Click the blue "+" button above the node
   - Fill in parent details
5. Add children:
   - Click the green "+" button below the node
   - Fill in child details
6. Continue building your tree
7. Click "Save Tree" when done

### Data Storage

Trees are saved to:
```
family-tree-app/data/family-trees.json
```

This file is automatically created when you save your first tree.

### Next Steps (Optional Enhancements)

You can extend this app with:
- Edit/delete functionality for nodes
- Multiple tree management (list of trees)
- Export to PDF or image
- Share tree via link
- Database integration (PostgreSQL, MongoDB)
- User authentication
- Spouse relationships
- Photo uploads for family members
- Notes and stories for each person

### Stopping the Server

When you're done, you can stop the dev server with:
```bash
Ctrl + C
```

## Enjoy Building Your Family Tree!
