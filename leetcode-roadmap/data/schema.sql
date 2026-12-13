CREATE TABLE concepts (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  level TEXT NOT NULL,
  summary TEXT NOT NULL,
  fundamentals TEXT NOT NULL,
  example TEXT NOT NULL,
  application TEXT NOT NULL,
  practice TEXT NOT NULL
);
CREATE TABLE resources (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  creator TEXT NOT NULL,
  url TEXT NOT NULL,
  note TEXT NOT NULL
);
CREATE TABLE concept_resources (
  concept_id TEXT NOT NULL REFERENCES concepts(id),
  resource_id TEXT NOT NULL REFERENCES resources(id),
  PRIMARY KEY (concept_id, resource_id)
);
CREATE TABLE concept_links (
  concept_id TEXT NOT NULL REFERENCES concepts(id),
  related_id TEXT NOT NULL REFERENCES concepts(id),
  PRIMARY KEY (concept_id, related_id),
  CHECK (concept_id <> related_id)
);
CREATE TABLE problems (
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL,
  url TEXT NOT NULL
);
CREATE TABLE problem_concepts (
  problem_id INTEGER NOT NULL REFERENCES problems(id),
  concept_id TEXT NOT NULL REFERENCES concepts(id),
  PRIMARY KEY (problem_id, concept_id)
);
