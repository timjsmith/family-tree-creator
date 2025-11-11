'use client';

import { Group, Title, Button } from '@mantine/core';
import { useRouter } from 'next/navigation';
import styles from './Header.module.css';

export function Header() {
  const router = useRouter();

  return (
    <header className={styles.header}>
      <Group justify="space-between" h="100%">
        <Title order={2} onClick={() => router.push('/')} style={{ cursor: 'pointer' }}>
          Family Tree Builder
        </Title>
        <Button onClick={() => router.push('/create-tree')}>
          Create New Tree
        </Button>
      </Group>
    </header>
  );
}
