'use client';

import { useState, useEffect } from 'react';
import { Container, Title, Button, Stack, Group, Paper, Text, Loader } from '@mantine/core';
import { useRouter, useParams } from 'next/navigation';
import { FamilyTree } from '@/types/familyTree';
import styles from './page.module.css';
import dayjs from 'dayjs';

export default function ViewTreePage() {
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

  const formatDate = (date: Date | string | null) => {
    if (!date) return null;
    return dayjs(date).format('MM-DD-YYYY');
  };

  const getDateRange = (dateOfBirth: Date | string | null, dateOfDeath: Date | string | null) => {
    const birth = formatDate(dateOfBirth);
    const death = formatDate(dateOfDeath);

    if (birth && death) {
      return `${birth} to ${death}`;
    } else if (birth) {
      return `${birth} to Present`;
    }
    return '';
  };

  const renderTreeFromNode = (memberId: string, visitedIds: Set<string> = new Set()): JSX.Element | null => {
    if (!familyTree || visitedIds.has(memberId)) return null;
    visitedIds.add(memberId);

    const member = familyTree.members[memberId];
    if (!member) return null;

    const hasParents = member.parents.length > 0;
    const hasChildren = member.children.length > 0;

    return (
      <div key={member.id} className={styles.treeLevel}>
        {/* Render parents */}
        {member.parents.length > 0 && (
          <div className={styles.parentsContainer}>
            <div className={styles.horizontalLine}></div>
            {member.parents.map((parentId) => renderTreeFromNode(parentId, visitedIds))}
          </div>
        )}

        {/* Connecting line from parents */}
        {hasParents && <div className={styles.verticalLineDown}></div>}

        {/* Render current node */}
        <Paper shadow="md" p="md" radius="md" className={styles.nodeCard}>
          <Stack gap="xs">
            <Text size="lg" fw={600}>
              {member.name || 'Unnamed'}
            </Text>
            {getDateRange(member.dateOfBirth, member.dateOfDeath) && (
              <Text size="sm" c="dimmed">
                {getDateRange(member.dateOfBirth, member.dateOfDeath)}
              </Text>
            )}
          </Stack>
        </Paper>

        {/* Connecting line to children */}
        {hasChildren && <div className={styles.verticalLineUp}></div>}

        {/* Render children */}
        {member.children.length > 0 && (
          <div className={styles.childrenContainer}>
            <div className={styles.horizontalLine}></div>
            {member.children.map((childId) => renderTreeFromNode(childId, visitedIds))}
          </div>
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
          <div>
            <Title order={1}>{familyTree.name}</Title>
            <Text c="dimmed">View Only Mode</Text>
          </div>
          <Group>
            <Button variant="light" onClick={() => router.push('/')}>
              Back to Home
            </Button>
            <Button onClick={() => router.push(`/edit-tree/${treeId}`)}>
              Edit Tree
            </Button>
          </Group>
        </Group>

        <Paper p="xl" radius="md" style={{ overflowX: 'auto' }}>
          <div className={styles.treeContainer}>
            {familyTree.rootMemberId && renderTreeFromNode(familyTree.rootMemberId)}
          </div>
        </Paper>
      </Stack>
    </Container>
  );
}
