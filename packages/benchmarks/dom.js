window.mount = (root, size) => {
  const list = document.createElement("ul");
  const rows = Array.from({ length: size }, (_, id) => {
    const item = document.createElement("li");
    item.textContent = String(id);
    list.appendChild(item);
    return item.firstChild;
  });
  root.appendChild(list);
  return (index, text) => {
    rows[index].data = text;
    return Promise.resolve();
  };
};
