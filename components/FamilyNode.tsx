'use client';

import { useState } from 'react';
import { Paper, TextInput, Stack, ActionIcon, Group, Text, Button, Tooltip, Modal } from '@mantine/core';
import { DateInput } from '@mantine/dates';
import { IconPlus, IconEdit, IconTrash } from '@tabler/icons-react';
import { FamilyMember } from '@/types/familyTree';
import styles from './FamilyNode.module.css';
import dayjs from 'dayjs';

interface FamilyNodeProps {
  member: FamilyMember;
  onUpdate: (id: string, updates: Partial<FamilyMember>) => void;
  onAddParent: (childId: string) => void;
  onAddChild: (parentId: string) => void;
  onDelete?: (memberId: string, shiftToParent: boolean) => void;
  depth?: number;
}

export function FamilyNode({
  member,
  onUpdate,
  onAddParent,
  onAddChild,
  onDelete,
  depth = 0,
}: FamilyNodeProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  const formatDate = (date: Date | null) => {
    if (!date) return null;
    return dayjs(date).format('MM-DD-YYYY');
  };

  const getDateRange = () => {
    const birth = formatDate(member.dateOfBirth);
    const death = formatDate(member.dateOfDeath);

    if (birth && death) {
      return `${birth} to ${death}`;
    } else if (birth) {
      return `${birth} to Present`;
    }
    return '';
  };

  const hasParents = member.parents.length > 0;
  const hasChildren = member.children.length > 0;

  const handleDelete = (shiftToParent: boolean) => {
    if (onDelete) {
      onDelete(member.id, shiftToParent);
      setDeleteModalOpen(false);
    }
  };

  return (
    <div className={styles.nodeContainer}>
      {/* Delete Modal */}
      <Modal
        opened={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="Delete Node"
        centered
      >
        <Stack gap="md">
          <Text>How would you like to delete this node?</Text>
          <Button
            fullWidth
            color="blue"
            onClick={() => handleDelete(true)}
          >
            Shift relationships to parent
          </Button>
          <Button
            fullWidth
            color="orange"
            onClick={() => handleDelete(false)}
          >
            Replace with empty node
          </Button>
          <Button
            fullWidth
            variant="light"
            onClick={() => setDeleteModalOpen(false)}
          >
            Cancel
          </Button>
        </Stack>
      </Modal>
      {/* Parent connection line and add button - only show if no parents */}
      {!hasParents && (
        <div className={styles.parentConnection}>
          <Tooltip label="Add Parent" position="top" withArrow>
            <ActionIcon
              size="lg"
              radius="xl"
              variant="filled"
              color="blue"
              onClick={() => onAddParent(member.id)}
              className={styles.addButton}
            >
              <IconPlus size={18} />
            </ActionIcon>
          </Tooltip>
          <div className={styles.verticalLine}></div>
        </div>
      )}

      {/* Member node */}
      <Paper shadow="md" p="md" radius="md" className={styles.nodeCard}>
        {!isEditing ? (
          <Stack gap="xs">
            <Group justify="space-between" align="flex-start">
              <div>
                <Text size="lg" fw={600}>
                  {member.name || 'Unnamed'}
                </Text>
                {getDateRange() && (
                  <Text size="sm" c="dimmed">
                    {getDateRange()}
                  </Text>
                )}
              </div>
              <ActionIcon
                size="sm"
                variant="subtle"
                color="gray"
                onClick={() => setIsEditing(true)}
              >
                <IconEdit size={16} />
              </ActionIcon>
            </Group>
          </Stack>
        ) : (
          <Stack gap="sm">
            <TextInput
              label="Name"
              placeholder="Enter name"
              value={member.name}
              onChange={(e) => onUpdate(member.id, { name: e.currentTarget.value })}
            />
            <DateInput
              label="Date of Birth"
              placeholder="Select date"
              value={member.dateOfBirth}
              onChange={(date) => onUpdate(member.id, { dateOfBirth: date })}
              valueFormat="MM/DD/YYYY"
              clearable
            />
            <DateInput
              label="Date of Death"
              placeholder="Select date"
              value={member.dateOfDeath}
              onChange={(date) => onUpdate(member.id, { dateOfDeath: date })}
              valueFormat="MM/DD/YYYY"
              clearable
            />
            <Group grow>
              <Button onClick={() => setIsEditing(false)} size="xs" variant="light">
                Done
              </Button>
              {onDelete && (
                <Button
                  onClick={() => setDeleteModalOpen(true)}
                  size="xs"
                  color="red"
                  variant="light"
                  leftSection={<IconTrash size={14} />}
                >
                  Delete
                </Button>
              )}
            </Group>
          </Stack>
        )}
      </Paper>

      {/* Child connection line and add button - move below when hasChildren */}
      <div className={`${styles.childConnection} ${hasChildren ? styles.hasChildren : ''}`}>
        {!hasChildren && <div className={styles.verticalLine}></div>}
        <Tooltip label="Add Child" position="bottom" withArrow>
          <ActionIcon
            size="lg"
            radius="xl"
            variant="filled"
            color="green"
            onClick={() => onAddChild(member.id)}
            className={styles.addButton}
          >
            <IconPlus size={18} />
          </ActionIcon>
        </Tooltip>
        {hasChildren && <div className={styles.verticalLine}></div>}
      </div>
    </div>
  );
}
