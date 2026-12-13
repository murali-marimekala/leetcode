const content = document.querySelector("#concept-content");
const conceptId = new URLSearchParams(location.search).get("id");

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== null) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function internalLink(id, title) {
  const link = element("a", title, "library-link");
  link.href = `./concepts.html?id=${encodeURIComponent(id)}`;
  return link;
}

function section(title, text, code = false) {
  const container = element("section", null, "tutorial-section");
  container.append(element("h2", title), element(code ? "pre" : "p", text));
  return container;
}

function renderList(concepts) {
  document.title = "Concept library | Pathwise";
  content.append(
    element("h1", "Build your toolkit.", "library-title"),
    element("p", "Explore reusable tutorials, from first principles to problem-solving patterns.", "library-intro"),
  );
  const list = element("div", null, "library-grid");
  concepts.forEach((concept) => {
    const card = element("article", null, "library-card");
    card.append(element("span", concept.level, "library-level"), internalLink(concept.id, concept.title), element("p", concept.summary));
    list.append(card);
  });
  content.append(list);
}

function externalLink(url, title) {
  const link = element("a", title, "library-link");
  const parsed = new URL(url);
  if (parsed.protocol !== "https:") throw new Error("Resource URL must use HTTPS");
  link.href = parsed.href;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  return link;
}

function renderConcept(concept) {
  document.title = `${concept.title} | Pathwise`;
  const back = element("a", "← All concepts", "back-link");
  back.href = "./concepts.html";
  content.append(back, element("span", concept.level, "library-level"),
    element("h1", concept.title, "library-title"),
    element("p", concept.summary, "library-intro"),
    section("Start with the fundamentals", concept.fundamentals),
    section("See it in action", concept.example, true),
    section("Why it matters", concept.application),
    section("Try it yourself", concept.practice));

  const resources = element("section", null, "tutorial-section");
  resources.append(element("h2", "Watch & learn"));
  if (!concept.resources.length) resources.append(element("p", "No videos recommended yet."));
  concept.resources.forEach((resource) => {
    const item = element("div", null, "resource-item");
    item.append(externalLink(resource.url, `${resource.title} ↗`),
      element("p", `${resource.creator} · ${resource.note}`));
    resources.append(item);
  });
  content.append(resources);

  const related = element("section", null, "tutorial-section");
  related.append(element("h2", "Related concepts"));
  if (!concept.related.length) related.append(element("p", "No related concepts yet."));
  const relatedLinks = element("div", null, "related-links");
  concept.related.forEach((item) => relatedLinks.append(internalLink(item.id, `${item.title} →`)));
  related.append(relatedLinks);
  content.append(related);

  const problems = element("section", null, "tutorial-section");
  problems.append(element("h2", "Practice with related problems"),
    element("p", "These problems use this concept; only problem 238 currently has a Pathwise roadmap."));
  const problemLinks = element("div", null, "related-links");
  concept.problems.forEach((problem) => {
    const title = `#${problem.id} ${problem.title}`;
    if (problem.id === 238) {
      const link = element("a", `${title} →`, "library-link");
      link.href = "./index.html#roadmap";
      problemLinks.append(link);
    } else {
      problemLinks.append(externalLink(problem.url, `${title} ↗`));
    }
  });
  if (!concept.problems.length) problems.append(element("p", "No related problems yet."));
  problems.append(problemLinks);
  content.append(problems);
}

function loadOfflineCatalog() {
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "./data/offline-catalog.js";
    script.onload = () => resolve(window.PATHWISE_OFFLINE_CATALOG);
    script.onerror = () => reject(new Error("The offline catalog could not be loaded."));
    document.head.append(script);
  });
}

function offlineConcept(catalog, id) {
  const concept = catalog.concepts.find((item) => item.id === id);
  if (!concept) return null;
  const resolve = (ids, items) => ids.map((itemId) => {
    const item = items.find((entry) => entry.id === itemId);
    if (!item) throw new Error(`Catalog reference not found: ${itemId}`);
    return item;
  });
  return {
    ...concept,
    resources: resolve(concept.resources, catalog.resources),
    related: resolve(concept.related, catalog.concepts),
    problems: resolve(concept.problems, catalog.problems),
  };
}

function showNotFound() {
  content.replaceChildren(element("h1", "Concept not found", "library-title"),
    element("p", "This concept is not in the catalog.", "library-intro"));
  const back = element("a", "← All concepts", "back-link");
  back.href = "./concepts.html";
  content.append(back);
}

async function load() {
  try {
    if (location.protocol === "file:") {
      const catalog = await loadOfflineCatalog();
      const data = conceptId ? offlineConcept(catalog, conceptId) : catalog.concepts;
      if (!data) {
        showNotFound();
        return;
      }
      content.replaceChildren();
      const notice = element("p", "Offline seed catalog: changes made to the SQLite database are available when using the Pathwise server.", "library-intro");
      if (conceptId) renderConcept(data);
      else renderList(data);
      content.prepend(notice);
      return;
    }
    const response = await fetch(conceptId ? `/api/concepts/${encodeURIComponent(conceptId)}` : "/api/concepts");
    if (response.status === 404 && conceptId) {
      showNotFound();
      return;
    }
    if (!response.ok) {
      throw new Error(`Catalog request failed (${response.status}).`);
    }
    const data = await response.json();
    content.replaceChildren();
    if (conceptId) renderConcept(data);
    else renderList(data);
  } catch (error) {
    console.error("Could not load the concept library:", error);
    content.replaceChildren(element("h1", "Unable to load the library", "library-title"),
      element("p", `${error.message} Make sure the Pathwise server is running; see the README for instructions.`, "library-intro"));
  }
}

load();
