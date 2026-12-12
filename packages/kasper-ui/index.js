import { Component, signal } from "kasper-js";

export class Button extends Component {
  static template =
    '<button type="button" @disabled="args.disabled" @on:click="press($event)">{{args.label ?? ""}}<slot /></button>';
  press(event) {
    return this.args.onPress?.(event);
  }
}

export class Dialog extends Component {
  static template = `<button type="button" @ref="trigger" aria-haspopup="dialog" @on:click="panel.showModal()">{{args.open}}</button>
 <dialog @ref="panel" @aria-label="args.title" @on:close="closed()">
   <h2>{{args.title}}</h2><slot />
   <button type="button" @on:click="panel.close()">Close</button>
 </dialog>`;
  closed() {
    this.trigger.focus();
    this.args.onClose?.();
  }
}

export class Dropdown extends Component {
  static template = `<label>{{args.label}}
 <select @bind="args.value" @name="args.name">
   <option @each="option of args.options" @key="option.value" @value="option.value">{{option.label}}</option>
 </select></label>`;
}

let serial = 0;
export class Tabs extends Component {
  static template = `<div role="tablist" @aria-label="args.label" @on:keydown="move($event)">
  <button type="button" role="tab" @each="tab with i of args.tabs"
    @id="tabId(i)" @aria-controls="panelId(i)" @aria-selected="selected(i)"
    @tabindex="current.value === i ? 0 : -1" @on:click="choose(i)">{{tab.label}}</button>
 </div>
 <div role="tabpanel" @each="tab with i of args.tabs" @id="panelId(i)"
   @aria-labelledby="tabId(i)" tabindex="0" @hidden="current.value !== i">{{tab.content}}</div>`;
  prefix = "k-tabs-" + ++serial;
  current = signal(0);
  tabId(index) {
    return this.prefix + "-tab-" + index;
  }
  panelId(index) {
    return this.prefix + "-panel-" + index;
  }
  selected(index) {
    return String(this.current.value === index);
  }
  choose(index) {
    this.current.value = index;
    this.args.onChange?.(index);
  }
  move(event) {
    const n = this.args.tabs.length;
    const from = this.current.value;
    const keys = {
      ArrowLeft: (from + n - 1) % n,
      ArrowRight: (from + 1) % n,
      Home: 0,
      End: n - 1,
    };
    if (!Object.hasOwn(keys, event.key) || !n) return;
    event.preventDefault();
    this.choose(keys[event.key]);
    this.ref.querySelectorAll('[role="tab"]')[this.current.value].focus();
  }
}

export class Table extends Component {
  static template = `<table><caption>{{args.caption}}</caption>
 <thead><tr><th @each="column of args.columns" scope="col">{{column.label}}</th></tr></thead>
 <tbody><tr @each="row of args.rows.value" @key="row.id">
 <td @each="column of args.columns">{{row[column.key]}}</td>
 </tr></tbody></table>`;
}

export class Field extends Component {
  static template = `<label>{{args.label}}
 <input @name="args.name" @type="args.type || 'text'" @required="args.required" @bind="args.value"
 @aria-describedby="errorId" @aria-invalid="invalid()" /></label>
 <p @id="errorId" role="status">{{message()}}</p>`;
  errorId = "k-error-" + ++serial;
  message() {
    return this.args.error?.value || "";
  }
  invalid() {
    return String(!!this.message());
  }
}

export class Form extends Component {
  static template = `<form @aria-label="args.label" @on:submit.prevent="submit($event)"><slot />
 <button type="submit">{{args.submitLabel}}</button></form>`;
  submit(event) {
    return this.args.onSubmit(new FormData(event.target));
  }
}

export const ui = {
  "k-button": { component: Button },
  "k-dialog": { component: Dialog },
  "k-dropdown": { component: Dropdown },
  "k-tabs": { component: Tabs },
  "k-table": { component: Table },
  "k-form": { component: Form },
  "k-field": { component: Field },
};
