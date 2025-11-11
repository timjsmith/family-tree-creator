import { NextRequest, NextResponse } from 'next/server';
import { FamilyTreeService } from '@/lib/familyTreeService';

// GET - Retrieve all family trees or a specific tree
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const treeId = searchParams.get('id');

    if (treeId) {
      // Get specific tree
      const tree = FamilyTreeService.getFamilyTree(treeId);
      if (!tree) {
        return NextResponse.json(
          { success: false, error: 'Family tree not found' },
          { status: 404 }
        );
      }
      return NextResponse.json({ success: true, tree }, { status: 200 });
    } else {
      // Get all trees (summary)
      const trees = FamilyTreeService.getAllFamilyTrees();
      return NextResponse.json({ success: true, trees }, { status: 200 });
    }
  } catch (error) {
    console.error('Error reading family trees:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to read family trees' },
      { status: 500 }
    );
  }
}

// POST - Create or update a complete family tree
export async function POST(request: NextRequest) {
  try {
    const familyTree = await request.json();

    // Validate required fields
    if (!familyTree.id || !familyTree.name) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields: id, name' },
        { status: 400 }
      );
    }

    // Save the tree
    FamilyTreeService.saveFamilyTree(familyTree);

    return NextResponse.json({ success: true, tree: familyTree }, { status: 200 });
  } catch (error) {
    console.error('Error saving family tree:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to save family tree' },
      { status: 500 }
    );
  }
}

// PUT - Update a specific family member
export async function PUT(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const memberId = searchParams.get('memberId');

    if (!memberId) {
      return NextResponse.json(
        { success: false, error: 'Missing memberId parameter' },
        { status: 400 }
      );
    }

    const updates = await request.json();

    FamilyTreeService.updateFamilyMember(memberId, updates);

    return NextResponse.json({ success: true, message: 'Member updated successfully' }, { status: 200 });
  } catch (error) {
    console.error('Error updating family member:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update family member' },
      { status: 500 }
    );
  }
}

// DELETE - Delete a family tree or member
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const treeId = searchParams.get('treeId');
    const memberId = searchParams.get('memberId');

    if (treeId) {
      // Delete entire tree
      FamilyTreeService.deleteFamilyTree(treeId);
      return NextResponse.json({ success: true, message: 'Tree deleted successfully' }, { status: 200 });
    } else if (memberId) {
      // Delete specific member
      FamilyTreeService.deleteFamilyMember(memberId);
      return NextResponse.json({ success: true, message: 'Member deleted successfully' }, { status: 200 });
    } else {
      return NextResponse.json(
        { success: false, error: 'Missing treeId or memberId parameter' },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error('Error deleting:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete' },
      { status: 500 }
    );
  }
}
