export interface AppGenerationFiles {
  files: Record<string, string>
  dependencies?: Record<string, string>
  template?: 'react' | 'vanilla'
}

export interface Artifact {
  id: string
  projectId: string
  version: number
  files: Record<string, string>
  dependencies: Record<string, string>
  template: 'react' | 'vanilla'
  createdAt: string
}

export const DEFAULT_REACT_DEPS: Record<string, string> = {
  react: '^18.2.0',
  'react-dom': '^18.2.0',
}

export const DEFAULT_GENERATED_APP: AppGenerationFiles = {
  template: 'react',
  dependencies: DEFAULT_REACT_DEPS,
  files: {
    '/App.js': `import { useState } from "react";

export default function App() {
  const [items, setItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("demo-todos") || "[]");
    } catch {
      return [];
    }
  });
  const [text, setText] = useState("");

  function persist(next) {
    setItems(next);
    localStorage.setItem("demo-todos", JSON.stringify(next));
  }

  function addItem() {
    const value = text.trim();
    if (!value) return;
    persist([...items, { id: crypto.randomUUID(), title: value, done: false }]);
    setText("");
  }

  return (
    <div style={{ fontFamily: "system-ui", padding: 24, maxWidth: 480 }}>
      <h1 style={{ marginTop: 0 }}>Atoms Demo App</h1>
      <div style={{ display: "flex", gap: 8 }}>
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="New todo" style={{ flex: 1 }} />
        <button onClick={addItem}>Add</button>
      </div>
      <ul>
        {items.map((item) => (
          <li key={item.id}>
            <label>
              <input
                type="checkbox"
                checked={item.done}
                onChange={() =>
                  persist(items.map((row) => (row.id === item.id ? { ...row, done: !row.done } : row)))
                }
              />{' '}
              {item.title}
            </label>
          </li>
        ))}
      </ul>
    </div>
  );
}
`,
  },
}