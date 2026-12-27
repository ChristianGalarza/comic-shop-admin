export interface PersonRef {
  id: number;
  name: string;
}

export interface Person extends PersonRef {
  isWriter: boolean;
  isDrawer: boolean;
}
