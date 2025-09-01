# DataPlay Portal: Vision & Product Requirements Document (PRD)

## 🌊 Vision Statement

**DataPlay Portal** is a next-generation, client-side web application that transforms data enrichment and analysis into an engaging, game-driven experience. Users upload their .csv or .xlsx files and interact with their data through a growing library of mini-games, each designed to add, edit, or analyze data in creative and insightful ways. The platform features a robust, visual history tracker, allowing users to navigate through every change, revert, and explore their data's evolution over time—all within a beautiful, aquatic-themed interface.

---

## 🎯 Product Goals

- **Make data enrichment fun, accessible, and interactive for everyone.**
- **Enable extensibility:** Support dozens (eventually hundreds) of mini-games, each with unique data manipulation or insight capabilities.
- **Empower users with full control:** Provide a powerful, visual history tracker for time-traveling through data changes.
- **Remain 100% client-side:** No server, no data leaves the user's device.

---

## 🧩 Core Features

### 1. **Mini-Game Engine**
- **Game Library:**
  - Start with 5 core games (Data Diver, Coral Classifier, Wave Weaver, Treasure Hunter, Current Calculator).
  - Support for dozens of additional games, each as a modular JS/CSS/HTML component.
  - Each game can add, edit, or analyze columns, rows, or cells.
  - Games can be chained: output of one is input to the next.
- **Game API:**
  - Standard interface for all games: `play(data, history) => Promise<newData>`
  - Games receive current data and history, return new data and a description of changes.
  - Games can define their own UI, rules, and animations.
- **Game Metadata:**
  - Name, icon, description, tags (e.g., "cleaning", "enrichment", "AI", "math", etc.)
  - Versioning for each game.

### 2. **Data Model & State Management**
- **Unified Data Model:**
  - All games operate on a shared, in-memory data structure (array of objects for rows, with column metadata).
  - Support for both .csv and .xlsx import/export.
- **Change Tracking:**
  - Every game action generates a diff (what changed, where, why).
  - Diffs are stored in a history stack.

### 3. **History Tracker (Time Machine)**
- **Visual Timeline:**
  - Timeline UI shows every change as a node (with game icon, timestamp, summary).
  - Users can scrub, click, or step through history.
- **State Restoration:**
  - Instantly revert to any previous state.
  - Branching: support for "forks" if user goes back and makes a new change.
- **Diff Viewer:**
  - See what changed between any two points in time (highlighted cells, added/removed rows/columns, etc.).
- **Annotations:**
  - Users and games can add notes to any change.

### 4. **User Experience & UI**
- **Aquatic Portal Theme:**
  - Animated, interactive underwater visuals.
  - Each game has its own personality, animations, and sound effects.
- **Game Selection & Discovery:**
  - Search, filter, and preview games in the library.
  - "Recommended for your data" suggestions.
- **Data Preview & Export:**
  - Always see a preview of the current data state.
  - Export at any point as .csv or .xlsx.
- **Accessibility:**
  - Keyboard navigation, screen reader support, color contrast options.

### 5. **Extensibility & Customization**
- **Plugin System:**
  - Developers can add new games by dropping in JS/CSS/HTML files.
  - Game manifest format for easy registration.
- **User-Created Games:**
  - (Future) Visual editor for users to create their own mini-games.

---

## 🛠️ Technical Requirements

- **Client-side only:** No backend, all processing in-browser.
- **Tech stack:** HTML5, CSS3, Vanilla JS (ES6+), FileReader API, SheetJS, PapaParse.
- **Modular architecture:**
  - `/js/games/` for all mini-games.
  - `/js/core/` for portal, data, and history management.
  - `/css/games/` for game-specific styles.
- **Performance:**
  - Efficient handling of large datasets (thousands of rows).
  - Lazy loading for games and history nodes.
- **Security:**
  - No data leaves the browser.
  - File handling is in-memory only.

---

## 🗺️ Example User Flow

1. **Upload Data:** User uploads a .csv or .xlsx file.
2. **Game Selection:** User browses/selects a mini-game to play.
3. **Play Game:** Game UI appears, user interacts and makes changes.
4. **History Update:** Changes are recorded, timeline node is added.
5. **Review/Undo:** User can view, revert, or branch from any point in history.
6. **Export:** User exports the enriched/augmented data at any time.

---

## 🚀 Future Directions

- **AI-powered games:** Games that use on-device ML models for smart suggestions.
- **Collaborative mode:** (Future) Real-time multiplayer data enrichment.
- **Advanced visualizations:** Interactive charts, graphs, and dashboards as games.
- **Mobile support:** Responsive and touch-friendly UI.

---

## 📁 Example Directory Structure

```
dataplay-portal/
├── index.html
├── VISION.md
├── README.md
├── css/
│   ├── style.css
│   ├── animations.css
│   └── games/
│       ├── diver.css
│       ├── classifier.css
│       ├── weaver.css
│       ├── hunter.css
│       └── calculator.css
├── js/
│   ├── main.js
│   ├── core/
│   │   ├── portal.js
│   │   ├── dataModel.js
│   │   └── history.js
│   └── games/
│       ├── diver.js
│       ├── classifier.js
│       ├── weaver.js
│       ├── hunter.js
│       └── calculator.js
└── assets/
    ├── images/
    ├── sounds/
    └── fonts/
```

---

## 📝 Summary

DataPlay Portal will redefine how people interact with and enrich their data—making it playful, powerful, and fully transparent. With a growing library of mini-games and a robust, visual history tracker, users will have unprecedented control and creativity in shaping their data, all within a beautiful, client-side aquatic world. 