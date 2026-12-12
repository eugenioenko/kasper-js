import { Component, Signal, ComponentRegistry } from "kasper-js";
export class Button extends Component<{
  label?: string;
  disabled?: boolean;
  onPress?: (event: MouseEvent) => unknown;
}> {}
export class Dialog extends Component<{
  open: string;
  title: string;
  onClose?: () => void;
}> {}
export class Dropdown extends Component<{
  name?: string;
  label: string;
  value: Signal<string>;
  options: { value: string; label: string }[];
}> {}
export class Tabs extends Component<{
  label: string;
  tabs: { label: string; content: string }[];
  onChange?: (index: number) => void;
}> {
  current: Signal<number>;
}
export class Table extends Component<{
  caption: string;
  columns: { key: string; label: string }[];
  rows: Signal<any[]>;
}> {}
export class Field extends Component<{
  name: string;
  label: string;
  type?: "text" | "email" | "password" | "search";
  value: Signal<string>;
  error?: Signal<string>;
  required?: boolean;
}> {}
export class Form extends Component<{
  label: string;
  submitLabel: string;
  onSubmit: (data: FormData) => unknown;
}> {}
export const ui: ComponentRegistry;
