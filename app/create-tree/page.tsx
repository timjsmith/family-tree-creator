'use client';

import { useState } from 'react';
import { Container, Title, Button, Stack, Group, Paper, TextInput } from '@mantine/core';
import { FamilyNode } from '@/components/FamilyNode';
import { FamilyMember, FamilyTree } from '@/types/familyTree';
import { v4 as uuidv4 } from 'uuid';
import styles from './page.module.css';

export default function CreateTreePage() {
  const [familyTree, setFamilyTree] = useState<FamilyTree>(() => {
    const rootId = uuidv4();
    return {
      id: uuidv4(),
      name: 'My Family Tree',
      rootMemberId: rootId,
      members: {
        [rootId]: {
          id: rootId,
          name: '',
          dateOfBirth: null,
          dateOfDeath: null,
          parents: [],
          children: [],
        },
      },
    };
  });

  const updateMember = (id: string, updates: Partial<FamilyMember>) => {
    setFamilyTree((prev) => ({
      ...prev,
      members: {
        ...prev.members,
        [id]: {
          ...prev.members[id],
          ...updates,
        },
      },
    }));
  };

  const addParent = (childId: string) => {
    const parentId = uuidv4();
    const newParent: FamilyMember = {
      id: parentId,
      name: '',
      dateOfBirth: null,
      dateOfDeath: null,
      parents: [],
      children: [childId],
    };

    setFamilyTree((prev) => ({
      ...prev,
      members: {
        ...prev.members,
        [parentId]: newParent,
        [childId]: {
          ...prev.members[childId],
          parents: [...prev.members[childId].parents, parentId],
        },
      },
    }));
  };

  const addChild = (parentId: string) => {
    const childId = uuidv4();
    const newChild: FamilyMember = {
      id: childId,
      name: '',
      dateOfBirth: null,
      dateOfDeath: null,
      parents: [parentId],
      children: [],
    };

    setFamilyTree((prev) => ({
      ...prev,
      members: {
        ...prev.members,
        [childId]: newChild,
        [parentId]: {
          ...prev.members[parentId],
          children: [...prev.members[parentId].children, childId],
        },
      },
    }));
  };

  const deleteMember = (memberId: string, shiftToParent: boolean) => {
    setFamilyTree((prev) => {
      const member = prev.members[memberId];
      if (!member) return prev;

      const newMembers = { ...prev.members };

      if (shiftToParent) {
        // Shift relationships to parent
        if (member.parents.length > 0) {
          const parentId = member.parents[0]; // Use first parent

          // Update parent's children to include this member's children
          newMembers[parentId] = {
            ...newMembers[parentId],
            children: [
              ...newMembers[parentId].children.filter(id => id !== memberId),
              ...member.children,
            ],
          };

          // Update children's parent references
          member.children.forEach(childId => {
            if (newMembers[childId]) {
              newMembers[childId] = {
                ...newMembers[childId],
                parents: newMembers[childId].parents.map(pid =>
                  pid === memberId ? parentId : pid
                ),
              };
            }
          });
        }

        // Delete the member
        delete newMembers[memberId];
      } else {
        // Replace with empty node
        newMembers[memberId] = {
          ...member,
          name: '',
          dateOfBirth: null,
          dateOfDeath: null,
        };
      }

      return {
        ...prev,
        members: newMembers,
      };
    });
  };

  const saveTree = async () => {
    try {
      const response = await fetch('/api/family-tree', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(familyTree),
      });

      if (response.ok) {
        alert('Family tree saved successfully!');
      } else {
        alert('Failed to save family tree');
      }
    } catch (error) {
      console.error('Error saving tree:', error);
      alert('Error saving family tree');
    }
  };

  const renderTreeFromNode = (memberId: string, visitedIds: Set<string> = new Set()): JSX.Element | null => {
    if (visitedIds.has(memberId)) return null;
    visitedIds.add(memberId);

    const member = familyTree.members[memberId];
    if (!member) return null;

    const hasChildren = member.children.length > 0;

    return (
      <div key={member.id} className={styles.treeLevel}>
        {/* Render current node */}
        <FamilyNode
          member={member}
          onUpdate={updateMember}
          onAddParent={addParent}
          onAddChild={addChild}
          onDelete={deleteMember}
        />

        {/* Render children below */}
        {hasChildren && (
          <>
            <div className={styles.verticalLineToChildren}></div>
            <div className={styles.childrenContainer}>
              {member.children.map((childId) => renderTreeFromNode(childId, visitedIds))}
            </div>
          </>
        )}
      </div>
    );
  };

  return (
    <Container size="xl">
      <Stack gap="xl">
        <Group justify="space-between">
          <Title order={1}>Create Family Tree</Title>
          <Button size="lg" color="green" onClick={saveTree}>
            Save Tree
          </Button>
        </Group>

        <Paper p="lg" radius="md" withBorder>
          <TextInput
            label="Family Tree Name"
            placeholder="Enter a name for this family tree"
            size="lg"
            value={familyTree.name}
            onChange={(e) => setFamilyTree(prev => ({ ...prev, name: e.target.value }))}
            mb="md"
          />
        </Paper>

        <Paper p="xl" radius="md" style={{ overflowX: 'auto' }}>
          <div className={styles.treeContainer}>
            {familyTree.rootMemberId && renderTreeFromNode(familyTree.rootMemberId)}
          </div>
        </Paper>
      </Stack>
    </Container>
  );
}
