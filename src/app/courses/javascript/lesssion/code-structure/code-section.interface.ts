export interface CodeItem {
  text: string;
  code?: string;
  children?: CodeItem[];
}

export interface CodeSection {
  id: string;
  title: string;
  items: CodeItem[];
}