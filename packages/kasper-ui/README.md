# @kasper/ui

Unstyled Kasper controls using native HTML, keyboard interaction and associated labels. Register the desired classes individually or spread `ui` into the App registry. See [components and testing](https://kasperjs.top/guides/ui-testing/) for examples.

Use this workspace package with the matching main build of kasper-js. Run `npm pack` in this directory to make a local tarball.

| Tag | Inputs |
| --- | --- |
| k-button | label or default slot, disabled, onPress(event) |
| k-dialog | open button text, title, default slot, optional onClose callback |
| k-dropdown | label, name, options of {value,label}, writable string signal value |
| k-field | label, name, value signal, optional type, required and error signal |
| k-form | label, submitLabel, onSubmit(FormData), default slot for fields |
| k-tabs | label, nonempty tabs of {label,content} with text content, optional onChange(index) |
| k-table | caption, columns of {key,label}, rows signal with unique row IDs |

These controls leave colors, contrast, spacing and visible focus styling to the app. Keep required labels meaningful. The dialog uses showModal and the browser's Escape behavior. Tabs support arrows, Home and End.
