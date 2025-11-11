'use client';

import { useState, useEffect } from 'react';
import { Container, Title, Text, Button, Paper, Stack, Grid, Card, Group, Badge, ActionIcon } from '@mantine/core';
import { IconTrash } from '@tabler/icons-react';
import { useRouter } from 'next/navigation';
import dayjs from 'dayjs';

interface TreeSummary {
  id: string;
  name: string;
  created_at: string;
  updated_at: string;
}

export default function Home() {
  const router = useRouter();
  const [trees, setTrees] = useState<TreeSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTrees();
  }, []);

  const fetchTrees = async () => {
    try {
      const response = await fetch('/api/family-tree');
      const data = await response.json();
      if (data.success) {
        setTrees(data.trees);
      }
    } catch (error) {
      console.error('Error fetching trees:', error);
    } finally {
      setLoading(false);
    }
  };

  const deleteTree = async (treeId: string, treeName: string) => {
    if (!confirm(`Are you sure you want to delete "${treeName}"? This action cannot be undone.`)) {
      return;
    }

    try {
      const response = await fetch(`/api/family-tree?treeId=${treeId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        // Remove the deleted tree from state
        setTrees(prev => prev.filter(tree => tree.id !== treeId));
        alert('Family tree deleted successfully!');
      } else {
        alert('Failed to delete family tree');
      }
    } catch (error) {
      console.error('Error deleting tree:', error);
      alert('Error deleting family tree');
    }
  };

  return (
    <Container size="xl" py="xl">
      <Stack gap="xl">
        <Group justify="space-between" align="center">
          <div>
            <Title order={1}>Family Tree Builder</Title>
            <Text size="lg" c="dimmed">
              Create and manage your family trees
            </Text>
          </div>
          <Button
            size="lg"
            onClick={() => router.push('/create-tree')}
          >
            Create New Family Tree
          </Button>
        </Group>

        {loading ? (
          <Text>Loading your family trees...</Text>
        ) : trees.length === 0 ? (
          <Paper
            shadow="sm"
            p="xl"
            radius="md"
            style={{ textAlign: 'center' }}
          >
            <Stack gap="lg" align="center">
              <Title order={3}>No Family Trees Yet</Title>
              <Text c="dimmed">
                Get started by creating your first family tree
              </Text>
              <Button
                size="lg"
                onClick={() => router.push('/create-tree')}
              >
                Create Your First Tree
              </Button>
            </Stack>
          </Paper>
        ) : (
          <div>
            <Title order={2} mb="md">Your Family Trees</Title>
            <Grid>
              {trees.map((tree) => (
                <Grid.Col key={tree.id} span={{ base: 12, sm: 6, md: 4 }}>
                  <Card shadow="sm" padding="lg" radius="md" withBorder>
                    <Stack gap="sm">
                      <Group justify="space-between" align="flex-start">
                        <Title order={4}>{tree.name}</Title>
                        <ActionIcon
                          color="red"
                          variant="subtle"
                          onClick={() => deleteTree(tree.id, tree.name)}
                          title="Delete this family tree"
                        >
                          <IconTrash size={18} />
                        </ActionIcon>
                      </Group>
                      <Text size="sm" c="dimmed">
                        Created: {dayjs(tree.created_at).format('MMM D, YYYY')}
                      </Text>
                      <Text size="sm" c="dimmed">
                        Updated: {dayjs(tree.updated_at).format('MMM D, YYYY')}
                      </Text>
                      <Group gap="xs" mt="md">
                        <Button
                          variant="filled"
                          fullWidth
                          onClick={() => router.push(`/view-tree/${tree.id}`)}
                        >
                          View Tree
                        </Button>
                        <Button
                          variant="light"
                          fullWidth
                          onClick={() => router.push(`/edit-tree/${tree.id}`)}
                        >
                          Edit
                        </Button>
                      </Group>
                    </Stack>
                  </Card>
                </Grid.Col>
              ))}
            </Grid>
          </div>
        )}
      </Stack>
    </Container>
  );
}
