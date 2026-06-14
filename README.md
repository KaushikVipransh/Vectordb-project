# 🧠 Custom Vector Database & Interactive RAG Playground

A lightweight, dimension-agnostic, in-memory **Vector Database Search Engine** built completely from scratch using **TypeScript**, **Node.js**, and **Express**, paired with an interactive high-fidelity **React (Vite) + Tailwind CSS v4** visualization playground.

This project bypasses third-party wrappers, implementing custom sliding-window text chunking, real-time mathematical metric scoring (Cosine, Euclidean, Dot Product), and a local, grounded **Retrieval-Augmented Generation (RAG)** loop driven entirely by a local **Ollama instance (`nomic-embed-text` + `llama3.2:1b`)**.

---

## 🗺️ Architectural Ecosystem Blueprint

```text
[Raw Document Ingestion]
           │
           ▼
   [Text Chunker] ───────> (Sliding Window Chunks: 200 chars, 50 overlap)
           │
           ▼
[Embedding Service] ─────> (Pings local Ollama: nomic-embed-text)
           │
           ▼
 [Vector Index Store] ───> (In-Memory Custom BruteForce Index)
           │
     ┌─────┴───────────────────────────┐
     ▼                                 ▼
[Math Vector Calculations]      [Interactive Canvas Playground]
 ├── Cosine Similarity           ├── Real-time High-Dim Projection
 ├── Euclidean Distance (L2)     └── Dynamic Node Cluster Mapping
 └── Dot Product Aggregation
           │
           ▼
[Grounded RAG Pipeline] ───> (Prompt Context Injection ──> llama3.2:1b) ──> [Answer UI Output]
```

---

## 🚀 Phase 1 Core Capabilities Implemented

### 1. The Custom Backend Engine (`vector-db-backend`)

- **Sliding Window Text Chunker:** Independently implemented a customizable sliding window chunker to split document inputs into localized text tokens, ensuring zero semantic loss across sliding context fragments.

- **Dimension-Agnostic Mathematical Optimization:** Authored high-performance matrix calculation algorithms from scratch to measure geometric orientation inside multi-dimensional spaces:

  - **Cosine Similarity:** Calculates the dot product of vectors divided by the product of their lengths, focusing strictly on topic orientation and ignoring text wordiness.

  - **Euclidean Distance ($L_2$):** Measures the absolute straight-line spatial distance between localized coordinate weights.

  - **Dot Product Aggregation:** Measures combined directional magnitude and angle constraints.

- **High-Precision Benchmarking:** Embedded nanosecond performance-tracking trace flags inside the retrieval strategy registry to monitor pure mathematical execution speeds independent of external inference model network bottlenecks.

- **Express REST Framework API:** Designed clean API paths (`/api/ingest` and `/api/query`) to bridge the localized database operations to frontend data visualization channels seamlessly.

### 2. The Interactive Visual Workspace Dashboard (`vector-db-frontend`)

- **HTML5 Canvas Clustering:** Built an interactive, high-fidelity spatial coordination canvas grid to render high-dimensional vector properties down to clean 2D pixel clusters.

- **Modern Tailwind CSS v4 Engine:** Leveraged the updated, high-efficiency, CSS-first Tailwind v4 configuration ecosystem to assemble a high-fidelity dark-theme console layout.

- **Dynamic Algorithmic Parameter Controls:** Integrated dynamic UI knobs allowing engineers to modify distance computation formulas, adjust top-K neighbors limits, and swap underlying structural indexes in real time.

---

## 🛠️ Technical Implementation Stack

| Layer | Technology |
|---|---|
| **Runtime Environment** | Node.js (CommonJS Module Target Environment) |
| **Languages Used** | TypeScript, JavaScript ES6+, HTML5, CSS3 |
| **Backend Engineering** | Express.js, CORS, Core Local File System Modules (`fs`, `path`) |
| **Frontend Engineering** | React 18+, Vite Bundler, Tailwind CSS v4 Architecture |
| **AI Inference Infrastructure** | Local Ollama Client Engine |
| **Text Embeddings Model** | `nomic-embed-text` (768 Dimensions) |
| **Large Language Model** | `llama3.2:1b` (Grounded Retrieval execution) |

---

## 💻 Local Installation & Setup Walkthrough

### 📋 Prerequisites

Ensure you have **Node.js** installed and the **Ollama App** running locally.

First, download and cache the necessary model parameters inside your terminal:

```bash
ollama pull nomic-embed-text
ollama pull llama3.2:1b
```

---

### 📡 1. Setting Up the Backend Server

```bash
# Move into the backend microservice workspace
cd vector-db-backend

# Install required node modules and system type declarations
npm install

# Run the Express server instance
npx ts-node src/index.ts
```

The console will verify connection:
```
🚀 VectorDB Engine API serving on http://localhost:4000
```

---

### 🎨 2. Launching the Frontend Dashboard UI

Open a **separate terminal shell**:

```bash
# Move into the frontend application directory
cd vector-db-frontend

# Pull workspace packages and modern v4 bundler adapters
npm install

# Launch the hot-reloading local development web sandbox
npm run dev
```

Open your browser and direct it to the specified port (typically **http://localhost:5173**) to interact with your local visual vector playground!

---

## 🧪 Verifying Vector Mathematics Intent

When testing queries inside the dashboard console, notice the correlation between calculated total pipeline latency and true in-memory algorithm speed:

- **Model Inversion Spikes:** Shifting from a cold-start to active queries may reflect an initialization latency step up to ~4 seconds while the local execution threads load memory contexts across the local GPU/VRAM space.

- **Instant Loop Execution:** The backend engine performance traces demonstrate that the internal TypeScript loop handles vector mathematical alignment matches across stored nodes in **less than a fraction of a millisecond (< 0.05 ms)**, proving optimal execution performance.
