export interface FamilyMember {
  id: string;
  name: string;
  dateOfBirth: Date | null;
  dateOfDeath: Date | null;
  parents: string[]; // IDs of parent nodes
  children: string[]; // IDs of child nodes
}

export interface FamilyTree {
  id: string;
  name: string;
  members: Record<string, FamilyMember>;
  rootMemberId: string | null;
}
