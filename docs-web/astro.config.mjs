import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

export default defineConfig({
  site: "https://kasperjs.top",
  integrations: [
    starlight({
      components: {
        Hero: "./src/components/Hero.astro",
        SocialIcons: './src/components/SocialIcons.astro',
      },
      customCss: ['./src/styles/custom.css'],
      head: [
        { tag: "meta", attrs: { property: "og:image", content: "https://kasperjs.top/social.png" } },
        { tag: "meta", attrs: { property: "og:image:alt", content: "Kasper.js interactive coffee counter and its HTML template" } },
        { tag: "meta", attrs: { name: "twitter:image", content: "https://kasperjs.top/social.png" } },
        {
          tag: 'script',
          attrs: {
            async: true,
            src: 'https://www.googletagmanager.com/gtag/js?id=G-04FFNYJXWM',
          },
        },
        {
          tag: 'script',
          content: `window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', 'G-04FFNYJXWM');`,
        },
      ],
      title: 'Kasper.js',
      description: 'Reactive components without the complexity. A signal, a class, and an HTML template — for developers and AI agents.',
      logo: {
        src: './src/assets/kasper.svg',
      },
      favicon: '/kasper.svg',
      social: [
        { icon: 'github', label: 'GitHub', href: 'https://github.com/eugenioenko/kasper-js' },
      ],
      sidebar: [
        { label: 'Getting Started', autogenerate: { directory: 'getting-started' } },
        {
          label: 'Guides',
          items: [
            { label: 'Components', link: '/guides/components/' },
            { label: 'Template Syntax', link: '/guides/templates/' },
            { label: 'Directives', link: '/guides/directives/' },
            { label: 'Signals', link: '/guides/signals/' },
            { label: 'State Management', link: '/guides/state-management/' },
            { label: 'Component Lifecycle', link: '/guides/lifecycle/' },
            { label: 'Styling', link: '/guides/styling/' },
            { label: 'Slots', link: '/guides/slots/' },
            { label: 'Pipes', link: '/guides/pipes/' },
            { label: 'Routing', link: '/guides/routing/' },
            { label: 'Lazy Loading', link: '/guides/lazy-loading/' },
            { label: 'Without a Build Pipeline', link: '/guides/without-a-build/' },
            { label: 'Custom Elements', link: '/guides/custom-elements/' },
            { label: 'AI-Driven Development', link: '/guides/agents/' },
            { label: 'Vite Integration', link: '/guides/vite/' },
            { label: 'Cookbook', link: '/guides/cookbook/' },
            { label: 'Production architecture', link: '/guides/architecture/' },
            { label: 'UI and testing', link: '/guides/ui-testing/' },
            { label: 'Starter gallery', link: '/guides/starters/' },
            { label: 'Showcase', link: '/guides/showcase/' },
            { label: 'Examples', link: '/guides/examples/' }
          ]
        },
        { label: 'Compare', autogenerate: { directory: 'compare' } },
        { label: 'Migration', autogenerate: { directory: 'migration' } },
        { label: 'Reference', autogenerate: { directory: 'reference' } },
      ],
    }),
  ],
});
