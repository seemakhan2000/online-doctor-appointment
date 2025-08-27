async function loadComponent(id, path) {
  try {
    const res = await fetch(path);
    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);

    const html = await res.text();
    const element = document.getElementById(id.replace("#", ""));

    if (!element) {
      console.error(`Element with ID '${id}' not found.`);
      return;
    }

    element.innerHTML = html;
  } catch (err) {
    console.error(`Failed to load component from ${path}:`, err);
  }
}
