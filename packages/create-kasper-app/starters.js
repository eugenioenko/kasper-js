// Shared by the CLI and playground so an export starts from the same source.
const bootstrap = `import { App } from 'kasper-js';
import { Starter } from './App.kasper';
import './theme.css';

App({ root: '#app', registry: { 'kasper-app': { component: Starter } } });`;

function starter(
  title,
  description,
  color,
  body,
  fields,
  modules = {},
  entry = bootstrap,
) {
  return {
    title,
    description,
    level: "Starter",
    files: {
      "App.kasper": `<template>
  <article>
    ${body}
  </article>
</template>

<script>
import { Component, signal } from 'kasper-js';
${modules["data.ts"] ? "import { data } from './data';" : ""}
export class Starter extends Component {
  ${fields}
}
</script>`,
      "main.ts": entry,
      ...modules,
      "theme.css": `body { display:grid; place-items:center; min-height:100vh; margin:0;
  background:#f2f3f6; color:#1d2034; font:16px/1.5 system-ui }
article { padding:clamp(16px,5vw,40px); background:white; border:1px solid #dedee8;
  border-radius:20px; box-shadow:0 16px 50px #2426380c;
  box-sizing:border-box; width:min(520px,84vw); --accent:${color} }
h1 { font-size:clamp(26px,5vw,38px); line-height:1.1; margin:12px 0; letter-spacing:-.04em }
small { color:var(--accent); font-weight:750; letter-spacing:.14em }
article button,article input { font:inherit; border:1px solid #dedee8;
  border-radius:9px; padding:.55rem .85rem; margin:4px 0; max-width:100%; box-sizing:border-box }
article button { cursor:pointer; color:white; background:var(--accent); border-color:transparent }
article button:disabled { opacity:.55; cursor:default }
section,nav { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between;
  gap:12px; border-top:1px solid #eee; padding:12px 0 }
meter { accent-color:var(--accent);width:45% }
output { font-weight:bold;display:block; padding:.6rem 0 }
a {color:var(--accent)}`,
    },
  };
}

export const starters = {
  dashboard: starter(
    "Operations dashboard",
    "Switch periods and compare team progress with native meters.",
    "#285497",
    `<small>WORKSPACE / OPERATIONS</small>
    <h1>Weekly progress</h1>
    <button @on:click="prior.value = !prior.value">{{prior.value ? 'Current week' : 'Previous week'}}</button>
    <p role="status">{{prior.value ? 'Last week' : 'This week'}}</p>
    <section @each="row of teams.value" @key="row.team">
      <strong>{{row.team}}</strong>
      <meter @aria-label="row.team" max="100" @value="row.percent"></meter>
      <span>{{row.percent}}%</span>
    </section>`,
    `prior = signal(false);
  teams = this.computed(() => this.prior.value ? data.last : data.now);`,
    {
      "data.ts": `export const data = {
  now: [{ team:'Design',percent:82 },{ team:'Engineering',percent:64 },{ team:'Support',percent:96 }],
  last: [{ team:'Design',percent:58 },{ team:'Engineering',percent:49 },{ team:'Support',percent:87 }]
};`,
    },
  ),
  saas: starter(
    "SaaS billing",
    "Model a seat-based subscription with monthly and annual quotes.",
    "#5740a0",
    `<small>NORTH / TEAM PLAN</small>
    <h1>Plan your workspace</h1>
    <p><label>Seats <input type="number" min="1" max="500" @bind="seats" /></label></p>
    <label><input type="checkbox" @bind="annual" /> Annual billing · save 20%</label>
    <output @if="valid.value">USD {{price.value}} per {{annual.value ? 'year' : 'month'}}</output>
    <p @else>Choose 1 to 500 whole seats.</p>`,
    `seats = signal(3);
  annual = signal(false);
  valid = this.computed(() => Number.isInteger(this.seats.value) && this.seats.value > 0 && this.seats.value <= 500);
  price = this.computed(() => this.seats.value * (this.annual.value ? 96 : 10));`,
  ),
  shop: starter(
    "E-commerce cart",
    "Add products, review quantities and clear a cart stored in a signal.",
    "#91501d",
    `<small>FIELD / OUTDOORS</small>
    <h1>Camp supplies</h1>
    <section @each="item of products" @key="item.id">
      <strong>{{item.name}} · USD {{item.price}}</strong>
      <button @on:click="add(item.id)">Add {{item.name}} ({{cart.value[item.id] || 0}})</button>
    </section>
    <output>Total USD {{total.value}}</output>
    <button @on:click="clear()">Clear cart</button>`,
    `products = data;
  cart = signal<Record<string, number>>({});
  total = this.computed(() => data.reduce((sum, item) =>
    sum + item.price * (this.cart.value[item.id] || 0), 0));
  add(id: string) {
    const old = this.cart.peek();
    this.cart.value = { ...old, [id]: (old[id] || 0) + 1 };
  }
  clear() { this.cart.value = {}; }`,
    {
      "data.ts": `export const data = [
  { id:'mug', name:'Mug', price:14 },
  { id:'torch', name:'Torch', price:28 },
  { id:'flask', name:'Flask', price:32 }
];`,
    },
  ),
  spa: starter(
    "Single-page app",
    "Navigate hash routes with browser history and clean up the route listener.",
    "#20635a",
    `<small>FIELD NOTES</small>
    <h1>{{page.value.title}}</h1>
    <nav aria-label="Sections">
      <button @each="link of links" @on:click="visit(link.id)" @disabled="page.value.id === link.id">{{link.title}}</button>
    </nav>
    <p>{{page.value.body}}</p>`,
    `links = data;
  route = signal(location.hash.slice(1));
  page = this.computed(() => data.find(p => p.id === this.route.value) ||
    (this.route.value ? { id:'404', title:'Page missing', body:'Choose a section above.' } : data[0]));
  visit(id:string) { location.hash = id; }
  onMount() {
    window.addEventListener('hashchange', () => this.route.value = location.hash.slice(1),
      { signal: this.$abortController.signal });
  }`,
    {
      "data.ts": `export const data = [
  {id:'home',title:'Home',body:'Your last trip was to the coast.'},
  {id:'journal',title:'Journal',body:'Day 1 · Walk the headland trail.'},
  {id:'about',title:'About',body:'An offline trip journal.'}
];`,
    },
  ),
  widget: starter(
    "Feedback widget",
    "Mount an independent custom element with an observed attribute and a response event.",
    "#8a245c",
    `<small>QUICK POLL</small>
    <h1>{{args.question.value}}</h1>
    <div @if="!answer.value">
      <button @on:click="vote('yes')">Yes</button>
      <button @on:click="vote('no')">No</button>
    </div>
    <p @else role="status">Thanks for your feedback.</p>`,
    `answer = signal('');
  vote(choice:string) {
    this.answer.value = choice;
    this.ref?.dispatchEvent(new CustomEvent('feedback',{detail:choice,bubbles:true}));
  }`,
    {},
    `import { kasperElement } from 'kasper-js';
import { Starter } from './App.kasper';
import './theme.css';
customElements.define('quick-poll', kasperElement(Starter,{attributes:['question']}));
const poll = document.createElement('quick-poll');
poll.setAttribute('question','Was this helpful?');
poll.addEventListener('feedback',e => console.log((e as CustomEvent).detail));
document.querySelector('#app')!.append(poll);`,
  ),
  landing: starter(
    "Launch page",
    "Capture an email with native validation and a local confirmation state.",
    "#19518b",
    `<small>DAYBREAK / EARLY ACCESS</small>
    <h1>A quieter place to plan your day.</h1>
    <p>Make a short list, set your pace and keep the afternoon free.</p>
    <form @if="!joined.value" @on:submit.prevent="join()">
      <label>Email <input type="email" @bind="email" required /></label>
      <button>Join waitlist</button>
    </form>
    <p @else role="status">Demo complete. No email was sent.</p>`,
    `email = signal('');
  joined = signal(false);
  join() {
    // Connect your own signup endpoint here before deploying.
    if (this.email.value.trim()) this.joined.value = true;
  }`,
  ),
};
