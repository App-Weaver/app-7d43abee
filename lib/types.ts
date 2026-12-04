export type ListSummary = {
  id: string;
  title: string;
  listDate: string;
  isDone: boolean;
  doneAt: string | null;
  createdAt: string;
  itemCount: number;
  checkedCount: number;
};

export type ListItem = {
  id: string;
  text: string;
  checked: boolean;
  position: number;
};

export type ListDetail = ListSummary & { items: ListItem[] };
