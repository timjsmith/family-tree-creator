'use client';

import { useState, useEffect } from 'react';
import { Container, Title, Button, Stack, Group, Paper, TextInput, Loader, Text } from '@mantine/core';
import { useRouter, useParams } from 'next/navigation';
import { FamilyNode } from '@/components/FamilyNode';
import { FamilyMember, FamilyTree } from '@/types/familyTree';
import { v4 as uuidv4 } from 'uuid';
import styles from './page.module.css';

export default function EditTreePage() {
  const router = useRouter();
  const params = useParams();
  const treeId = params.id as string;

  const [familyTree, setFamilyTree] = useState<FamilyTree | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (treeId) {
      fetchTree();
    }
  }, [treeId]);

  const fetchTree = async () => {
    try {
      const response = await fetch(`/api/family-tree?id=${treeId}`);
      const data = await response.json();
      if (data.success && data.tree) {
        setFamilyTree(data.tree);
      }
    } catch (error) {
      console.error('Error fetching tree:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateMember = (id: string, updates: Partial<FamilyMember>) => {
    if (!familyTree) return;
    setFamilyTree((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        members: {
          ...prev.members,
          [id]: {
            ...prev.members[id],
            ...updates,
          },
        },
      };
    });
  };

  const addParent = (childId: string) => {
    if (!familyTree) return;
    const parentId = uuidv4();
    const newParent: FamilyMember = {
      id: parentId,
      name: '',
      dateOfBirth: null,
      dateOfDeath: null,
      parents: [],
      children: [childId],
    };

    setFamilyTree((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        members: {
          ...prev.members,
          [parentId]: newParent,
          [childId]: {
            ...prev.members[childId],
            parents: [...prev.members[childId].parents, parentId],
          },
        },
      };
    });
  };

  const addChild = (parentId: string) => {
    if (!familyTree) return;
    const childId = uuidv4();
    const newChild: FamilyMember = {
      id: childId,
      name: '',
      dateOfBirth: null,
      dateOfDeath: null,
      parents: [parentId],
      children: [],
    };

    setFamilyTree((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        members: {
          ...prev.members,
          [childId]: newChild,
          [parentId]: {
            ...prev.members[parentId],
            children: [...prev.members[parentId].children, childId],
          },
        },
      };
    });
  };

  const deleteMember = (memberId: string, shiftToParent: boolean) => {
    setFamilyTree((prev) => {
      if (!prev) return prev;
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
    if (!familyTree) return;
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
        router.push('/');
      } else {
        alert('Failed to save family tree');
      }
    } catch (error) {
      console.error('Error saving tree:', error);
      alert('Error saving family tree');
    }
  };

  const renderTreeFromNode = (memberId: string, visitedIds: Set<string> = new Set()): JSX.Element | null => {
    if (!familyTree || visitedIds.has(memberId)) return null;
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

  if (loading) {
    return (
      <Container size="xl" py="xl">
        <Stack align="center" gap="md">
          <Loader size="lg" />
          <Text>Loading family tree...</Text>
        </Stack>
      </Container>
    );
  }

  if (!familyTree) {
    return (
      <Container size="xl" py="xl">
        <Stack align="center" gap="md">
          <Title order={2}>Family Tree Not Found</Title>
          <Button onClick={() => router.push('/')}>Go Back Home</Button>
        </Stack>
      </Container>
    );
  }

  return (
    <Container size="xl">
      <Stack gap="xl">
        <Group justify="space-between">
          <Title order={1}>Edit Family Tree</Title>
          <Group>
            <Button variant="light" onClick={() => router.push('/')}>
              Cancel
            </Button>
            <Button size="lg" color="green" onClick={saveTree}>
              Save Tree
            </Button>
          </Group>
        </Group>

        <Paper p="lg" radius="md" withBorder>
          <TextInput
            label="Family Tree Name"
            placeholder="Enter a name for this family tree"
            size="lg"
            value={familyTree.name}
            onChange={(e) => setFamilyTree(prev => prev ? { ...prev, name: e.target.value } : prev)}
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
