import type { Component } from "./component";
import { valueChanged, controlValue, watchControl } from "./controls";

function set(element: HTMLElement, key: string, value: string | null) {
  if (value == null) Element.prototype.removeAttribute.call(element, key);
  else Element.prototype.setAttribute.call(element, key, value);
}

// A writer belongs to one mounted attribute. Keep the original markup
// separate from the previous dynamic output so updates cannot accumulate.
export function attributeWriter(element: HTMLElement, name: string, owner: Component) {
  const bases = name === "attr" ? new Map<string, string | null>() : undefined;
  const style = name === "style" ? Element.prototype.getAttribute.call(element, name) : null;
  let selected: unknown;
  if ((name === "value" || bases) && element instanceof HTMLSelectElement) {
    watchControl(element, () => {
      if (!bases || bases.has("value")) controlValue(element, selected);
    }, !!bases);
  }

  function write(key: string, value: unknown, base?: string | null) {
    if (key.startsWith("aria-") && value === false) value = "false";
    const absent = value == null || value === false;
    if (key === "style") {
      if (absent) value = base;
      else if (typeof value === "object") {
        set(element, key, base);
        const declaration = Reflect.get(HTMLElement.prototype, "style", element);
        for (const [property, css] of Object.entries(value)) {
          if (css == null || css === false) continue;
          const prop = property.startsWith("--") ? property : property.replace(/[A-Z]/g, c => "-" + c.toLowerCase());
          declaration.setProperty(prop, String(css));
        }
        return;
      } else if (base) value = base + "; " + value;
    } else if (key === "class" && base) {
      value = absent || !value ? base : base + " " + value;
    }

    if (key === "checked" && element instanceof HTMLInputElement) element.checked = !absent;
    if (key === "value" && (element instanceof HTMLInputElement ||
        element instanceof HTMLTextAreaElement || element instanceof HTMLSelectElement)) {
      selected = absent ? "" : value;
      controlValue(element, selected);
    }
    const text = value == null || value === false ? null : String(value);
    if (Element.prototype.getAttribute.call(element, key) !== text) set(element, key, text);
    if (key === "value") valueChanged(element, owner);
  }

  return (value: unknown) => {
    if (!bases) return write(name, value, style);
    const attrs = value && typeof value === "object" ? value : {};
    for (const [key, base] of bases) {
      if (!Object.prototype.hasOwnProperty.call(attrs, key)) {
        write(key, base);
        bases.delete(key);
        if (key === "value" && base == null) {
          if (element instanceof HTMLTextAreaElement) element.value = element.defaultValue;
          if (element instanceof HTMLSelectElement) {
            element.selectedIndex = -1;
            for (const option of Array.from(element.options)) {
              if (option.defaultSelected || (!element.multiple && element.size <= 1 &&
                  element.selectedIndex < 0 && !option.disabled && !option.closest("optgroup[disabled]"))) {
                option.selected = true;
              }
            }
          }
        }
      }
    }
    for (const [key, next] of Object.entries(attrs)) {
      if (/^on/i.test(key)) continue;
      if (!bases.has(key)) bases.set(key, Element.prototype.getAttribute.call(element, key));
      write(key, next, bases.get(key));
    }
  };
}
