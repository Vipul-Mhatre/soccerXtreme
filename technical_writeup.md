# PlayerNation Technical Match Report Pipeline - Technical Write-Up

## 1. Data Preprocessing & Pipeline Engineering

### The Problem
Raw football match data contains thousands of event-level logs (passes, duels, throw-ins, clearances, shots, goalkeeper actions) per game. A typical match file contains over 1,500 events, translating to ~500KB of raw JSON. Sending this entire stream directly to an LLM is impractical:
1. It exceeds context window efficiency and increases token cost.
2. It floods the LLM with minor event details (e.g., simple passes), hindering its ability to identify the overarching narrative, turning points, and tactical themes.
3. Parsing such a large file on a mobile device at runtime consumes significant memory and processing power, creating visible lag (UI jank).

### Our Preprocessing Approach (Ahead-of-Time Aggregation)
To address these limitations, we designed a Node.js-based preprocessing pipeline (`scratch/preprocess.js`) that processes all 64 FIFA World Cup 2018 matches *ahead of bundle time*. This pipeline transforms the event streams into a highly structured, lightweight JSON dataset of **~3.6KB per match** (reduced from 500KB - a 99% reduction).

The pipeline aggregates the data into three key features:
1.  **Team-Level Statistics**: Pre-calculates metrics such as possession percentage (calculated using the ratio of successful passes), total/accurate passes, shots/shots on target, duels won rate, fouls, corners, cards (yellow/red), and offsides.
2.  **Standout Player Performances**: Ranks players using a custom formula that awards positive weights for goals (4.0), assists (2.5), key passes (1.0), pass accuracy (1.5), duel success (1.5), and shots on target (0.5). It extracts the top 3 standout players for each team.
3.  **Key Moments & Chronological Timeline**: Distills the timeline to include only game-defining moments (goals, own goals, yellow/red cards) with resolved player and team names, assist info, and score progression.

This preprocessed dataset is saved directly inside `src/constants/preprocessedMatches.ts` as an static dictionary, enabling instantaneous match loading on any mobile device (Android/iOS) or web browser.

---

## 2. LLM Integration & Resiliency Loop

### Prompt Design
The prompt is constructed dynamically by wrapping the preprocessed match data in a structured role instruction. The LLM is instructed to act as a **professional football tactical coach and analyst** to produce a structured Markdown report covering:
1.  **Match Overview & Narrative** (storytelling style).
2.  **Key Moments & Turning Points** (timeline analysis).
3.  **Standout Performances** (top players' analysis).
4.  **Team-Level Tactical Patterns** (possession, threat, and solidity).
5.  **Actionable Insights & Recommendations** (coaching tips).

By presenting the LLM with pre-aggregated stats, standout ratings, and a curated timeline, it is able to focus on high-level reasoning rather than getting lost in thousands of individual passes.

### API Key Fallback Chain
To ensure maximum availability under rate limits, invalid keys, or networking issues, the application implements a cascading fallback loop:
1.  Users can save up to **4 Gemini API Keys** in the app's settings.
2.  When a report is requested, the client loops through the keys in order (Key 1 to Key 4).
3.  If a request fails, the error is logged, and the client immediately attempts the next key.
4.  **On-Device Heuristic Fallback**: If all keys fail (or no keys are configured), the app automatically triggers a local JavaScript heuristic engine (`src/utils/localSlm.ts`). This local engine uses sophisticated rule-based templates, statistical thresholds (possession, clinical efficiency, passing accuracy), and phrasal variations to generate a structured tactical report instantly. This guarantees the user *always* receives a readable report.

---

## 3. Architecture & Trade-Offs

```mermaid
graph TD
    A[index.tsx: Home Screen] -->|Select Match| B[match-detail.tsx: Component]
    B -->|Check Keys| C[storage.ts: AsyncStorage]
    B -->|Generate| D[geminiClient.ts: API Loop]
    D -->|Try Keys 1-4| E{Gemini API}
    E -->|Success| F[Markdown Content]
    E -->|Fail / Off-line| G[localSlm.ts: Heuristic Engine]
    G --> F
    F -->|Render| H[markdown-renderer.tsx]
```

### Key Decisions & Trade-Offs
*   **Single-Page State Navigation**: Pushing stack screens on top of Expo Router's custom tabs layout can lead to routing conflicts on Web. We decided to handle Match Detail transitions conditionally using local React state (`selectedMatchId`). This ensures a completely bug-free routing experience across Android, iOS, and Web.
*   **Static Preprocessed Asset**: Bundling all preprocessed matches directly inside the JavaScript build (230KB) eliminates the need for filesystem reads or remote databases, ensuring offline support and zero load delay.
*   **Direct HTTP Fetch for Gemini**: Instead of installing Google's official generative AI SDK, we implemented direct HTTP fetch requests. This minimizes app dependencies, reduces bundle size, and prevents peer-dependency compilation issues with React Native.

---

## 4. Future Enhancements & Limitations

### Future Improvements (with more time)
*   **Interactive Pitch Maps**: We can extract the coordinate data (`x` and `y` from events) for shots and passes to render an interactive SVG pitch chart in the UI, highlighting where shots were taken and passing networks.
*   **Custom Prompting**: Allow coaches to toggle the report's "Tone of Voice" (e.g., encouraging, critical, academic, or journalistic).
*   **Live Event Streaming Integration**: Connect the pipeline to a live WebSocket match event stream to update the dashboard and generate reports in real-time.

### Known Limitations
*   **Wyscout Event Resolution**: Substitutions and certain assist mappings are not explicitly declared in every event log and are estimated based on event sequences and tags.
*   **Local Engine Variation**: While the local heuristic fallback engine generates high-quality tactical reports, it lacks the true semantic creativity and open-ended vocabulary of an LLM.
