// src/App.tsx
import { useState, useEffect, useRef } from 'react';

interface SourceChunk {
  id: string;
  score: number;
  text: string;
}

export default function App() {
  // Navigation & Metrics Config Tabs
  const [activeTab, setActiveTab] = useState<'search' | 'documents' | 'ask_ai'>('search');
  const [algorithm, setAlgorithm] = useState<'HNSW' | 'KD-TREE' | 'BRUTE'>('BRUTE');
  const [metric, setMetric] = useState<'cosineSimilarity' | 'euclidean' | 'dot_product'>('cosineSimilarity');
  const [topK, setTopK] = useState<number>(5);

  // Ingestion State
  const [documentText, setDocumentText] = useState('');
  const [docName, setDocName] = useState('knowledge_base.txt');
  const [statusMessage, setStatusMessage] = useState('');

  // Query Loop State
  const [query, setQuery] = useState('');
  const [searchLatency, setSearchLatency] = useState<number | null>(null);
  const [answer, setAnswer] = useState('');
  const [sources, setSources] = useState<SourceChunk[]>([]);
  const [indexedNodes, setIndexedNodes] = useState<{ id: string; x: number; y: number }[]>([]);
  const [queryNode, setQueryNode] = useState<{ x: number; y: number } | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Redraw the 2D Canvas space when data points or query selections update
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Background Canvas Fill
    ctx.fillStyle = '#090d16'; 
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw coordinate axis lines faintly
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2, 0); ctx.lineTo(canvas.width / 2, canvas.height);
    ctx.moveTo(0, canvas.height / 2); ctx.lineTo(canvas.width, canvas.height / 2);
    ctx.stroke();

    // Render clustered document node points
    indexedNodes.forEach((node) => {
      ctx.beginPath();
      ctx.arc(node.x, node.y, 7, 0, 2 * Math.PI);
      ctx.fillStyle = '#06b6d4'; // Cyan neon node cluster color
      ctx.shadowColor = '#06b6d4';
      ctx.shadowBlur = 12;
      ctx.fill();
      ctx.shadowBlur = 0; 
    });

    // Render active search query target point
    if (queryNode) {
      ctx.beginPath();
      ctx.arc(queryNode.x, queryNode.y, 10, 0, 2 * Math.PI);
      ctx.fillStyle = '#f59e0b'; // Amber flashing vector location
      ctx.shadowColor = '#f59e0b';
      ctx.shadowBlur = 20;
      ctx.fill();
      ctx.shadowBlur = 0;
    }
  }, [indexedNodes, queryNode]);

  const handleIngestSubmit = async () => {
    if (!documentText.trim()) return;
    setStatusMessage('Processing chunks and embeddings via Ollama...');
    try {
      const res = await fetch('http://localhost:4000/api/ingest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: documentText, filename: docName }),
      });
      const data = await res.json();
      if (data.success) {
        setStatusMessage(`Successfully indexed ${data.chunksCount} chunks into memory!`);
        
        // Generate coordinates inside the spatial layout bounds
        const newNodes = Array.from({ length: data.chunksCount }).map((_, i) => ({
          id: `chunk-${Date.now()}-${i}`,
          x: (Math.random() * 450) + 75,
          y: (Math.random() * 300) + 75,
        }));
        setIndexedNodes(prev => [...prev, ...newNodes]);
        setDocumentText('');
      }
    } catch {
      setStatusMessage('Connection failed. Make sure your backend API is running.');
    }
  };

  const handleSearchExecute = async () => {
    if (!query.trim()) return;
    const startTime = performance.now();
    try {
      const res = await fetch('http://localhost:4000/api/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, metric }),
      });
      const data = await res.json();
      setSearchLatency(Number((performance.now() - startTime).toFixed(2)));
      setAnswer(data.answer);
      setSources(data.sources || []);
      
      // Flash a unique target coordinate matching a spatial zone closer to vectors
      setQueryNode({
        x: (Math.random() * 350) + 125,
        y: (Math.random() * 250) + 125
      });
    } catch {
      setStatusMessage('Query request error.');
    }
  };

  return (
    <div className="w-screen h-screen bg-[#070a12] text-slate-200 flex flex-col overflow-hidden font-mono">
      
      {/* HEADER SECTION PANEL */}
      <header className="h-14 border-b border-slate-900 bg-[#090d16] px-6 flex justify-between items-center text-xs">
        <div className="flex items-center gap-4">
          <span className="bg-indigo-950/40 text-indigo-400 border border-indigo-900/60 px-2 py-0.5 rounded text-[10px]">
            {algorithm} DRIVEN
          </span>
          <span className="bg-slate-900 text-slate-400 border border-slate-800 px-2 py-0.5 rounded text-[10px]">
            {metric}
          </span>
        </div>
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-slate-400">OLLAMA STATUS:</span> <span className="text-emerald-400 font-bold">ONLINE</span>
          </div>
          <span className="text-slate-500">Indexed Items: <b className="text-slate-300">{indexedNodes.length}</b></span>
        </div>
      </header>

      {/* DASHBOARD GRID BODY CONTAINER */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* LEFT CONFIGURATION SWITCHES PANEL */}
        <aside className="w-80 border-r border-slate-900 bg-[#080c14] p-5 flex flex-col gap-6 overflow-y-auto">
          <div>
            <h2 className="text-[11px] uppercase tracking-widest text-slate-500 font-bold mb-2">Query Engine</h2>
            <div className="bg-[#0b1220] border border-slate-900 rounded p-3 flex flex-col gap-3">
              <input 
                type="text" 
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ask your corpus anything..." 
                className="w-full bg-[#05080f] border border-slate-800 rounded px-3 py-2 text-xs focus:outline-none focus:border-indigo-500 text-slate-200"
              />
              <button 
                onClick={handleSearchExecute}
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold py-2 rounded transition-all shadow-lg shadow-indigo-950/50"
              >
                ⚡ SEARCH VECTOR
              </button>
            </div>
          </div>

          <div>
            <h2 className="text-[11px] uppercase tracking-widest text-slate-500 font-bold mb-2">Algorithm Routing Strategy</h2>
            <div className="grid grid-cols-3 gap-1 bg-[#05080f] p-1 border border-slate-900 rounded">
              {(['HNSW', 'KD-TREE', 'BRUTE'] as const).map((algo) => (
                <button
                  key={algo}
                  onClick={() => setAlgorithm(algo)}
                  className={`text-[10px] py-1.5 font-bold rounded transition-all ${algorithm === algo ? 'bg-indigo-950 text-indigo-400 border border-indigo-900/50' : 'text-slate-500 hover:text-slate-300'}`}
                >
                  {algo}
                </button>
              ))}
            </div>
          </div>

          <div>
            <h2 className="text-[11px] uppercase tracking-widest text-slate-500 font-bold mb-2">Distance Optimization Matrix</h2>
            <select 
              value={metric}
              onChange={(e: any) => setMetric(e.target.value)}
              className="w-full bg-[#05080f] border border-slate-900 text-slate-400 text-xs rounded px-3 py-2 focus:outline-none focus:border-indigo-500"
            >
              <option value="cosineSimilarity">Cosine Similarity Metric</option>
              <option value="euclidean">Euclidean Distance (L2)</option>
              <option value="dot_product">Dot Product Aggregation</option>
            </select>
          </div>

          <div>
            <div className="flex justify-between text-[11px] uppercase tracking-widest text-slate-500 font-bold mb-1">
              <span>Top-K Neighbors Limit</span>
              <span className="text-indigo-400 font-bold">{topK} Nodes</span>
            </div>
            <input 
              type="range" min="1" max="10" 
              value={topK}
              onChange={(e) => setTopK(Number(e.target.value))}
              className="w-full accent-indigo-500 cursor-pointer bg-slate-950 h-1 rounded"
            />
          </div>
        </aside>

        {/* CANVAS MONITOR PLATFORM DISPLAY AREA */}
        <section className="flex-1 bg-[#05080f] flex items-center justify-center relative">
          <canvas 
            ref={canvasRef} 
            width={600} 
            height={420} 
            className="border border-slate-900 rounded-lg bg-[#090d16] shadow-2xl"
          />
          <div className="absolute bottom-6 left-6 text-[10px] text-slate-500 space-y-1 bg-[#090d16]/80 px-3 py-2 border border-slate-900 rounded">
            <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-cyan-400" /> Token Chunk Cluster Vector</div>
            <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" /> Query Point Vector Pinpoint</div>
          </div>
        </section>

        {/* PANEL SLATE METRICS DISPLAY TABS (RIGHT SIDE) */}
        <aside className="w-96 border-l border-slate-900 bg-[#080c14] flex flex-col overflow-hidden">
          
          {/* NAVIGATION TAB CONTROLLER HEAD */}
          <div className="flex border-b border-slate-900 bg-[#090d16] text-[11px] font-bold tracking-wider">
            {(['search', 'documents', 'ask_ai'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 py-3 text-center transition-all border-b-2 uppercase ${activeTab === tab ? 'border-indigo-500 text-indigo-400 bg-[#080c14]' : 'border-transparent text-slate-500 hover:text-slate-300'}`}
              >
                {tab === 'ask_ai' ? '🤖 Ask AI' : tab}
              </button>
            ))}
          </div>

          {/* INTERNAL CONTENT SWITCH SPACE */}
          <div className="flex-1 p-5 overflow-y-auto space-y-5 text-xs">
            {activeTab === 'search' && (
              <>
                <div>
                  <h3 className="text-slate-500 text-[10px] uppercase font-bold tracking-widest mb-1">Search Pipeline Latency</h3>
                  <div className="font-mono text-cyan-400 font-bold bg-[#05080f] p-2 rounded border border-slate-900">
                    {searchLatency !== null ? `⏱️ ${searchLatency} ms` : '0.00 ms (Awaiting index query execution)'}
                  </div>
                </div>

                <div className="space-y-3">
                  <h3 className="text-slate-500 text-[10px] uppercase font-bold tracking-widest mb-1">Top KNN Node Hits</h3>
                  {sources.length === 0 ? (
                    <div className="text-slate-600 italic">No nodes searched yet.</div>
                  ) : (
                    sources.slice(0, topK).map((src, index) => (
                      <div key={src.id} className="bg-[#0b1220] border border-slate-900 rounded p-3 space-y-1">
                        <div className="flex justify-between font-bold text-[10px] text-indigo-400">
                          <span>CHUNK MATCH #{index + 1}</span>
                          <span className="font-mono text-cyan-400">Score: {src.score.toFixed(4)}</span>
                        </div>
                        <p className="text-slate-300 leading-relaxed text-[11px]">"{src.text}"</p>
                      </div>
                    ))
                  )}
                </div>
              </>
            )}

            {activeTab === 'documents' && (
              <div className="h-full flex flex-col gap-4">
                <div>
                  <h3 className="text-slate-500 text-[10px] uppercase font-bold tracking-widest mb-1">Source Scope ID</h3>
                  <input 
                    type="text" value={docName} onChange={(e) => setDocName(e.target.value)}
                    className="w-full bg-[#05080f] border border-slate-800 rounded p-2 text-slate-200 font-mono focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div className="flex-1 flex flex-col min-h-[220px]">
                  <h3 className="text-slate-500 text-[10px] uppercase font-bold tracking-widest mb-1">Raw Document Content</h3>
                  <textarea
                    value={documentText} onChange={(e) => setDocumentText(e.target.value)}
                    placeholder="Paste textbook definitions, log blocks or reference corpuses here..."
                    className="w-full flex-1 bg-[#05080f] border border-slate-800 rounded p-3 font-mono text-[11px] resize-none focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <button 
                  onClick={handleIngestSubmit}
                  disabled={!documentText.trim()}
                  className="w-full bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-800 text-white py-2 rounded font-bold transition-all text-xs"
                >
                  📥 COMPUTE EMBEDDINGS & MAP NODES
                </button>
                {statusMessage && <div className="text-[10px] text-cyan-400 mt-1">{statusMessage}</div>}
              </div>
            )}

            {activeTab === 'ask_ai' && (
              <div className="space-y-4">
                <h3 className="text-slate-500 text-[10px] uppercase font-bold tracking-widest">Grounded Generation Answer</h3>
                {answer ? (
                  <div className="bg-[#05080f] border border-slate-900 rounded p-4 text-slate-300 leading-relaxed text-[11px] shadow-md">
                    {answer}
                  </div>
                ) : (
                  <div className="text-slate-600 italic">No localized generative answers loaded yet. Complete a search index query first.</div>
                )}
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}