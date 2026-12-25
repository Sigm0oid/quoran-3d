// Client-side Quran RAG Engine (TF-IDF + Cosine Similarity, EN + AR)
// Grounds answers strictly in the verified passages, tafsir summaries & historical context in window.QURAN_GRAPH.

class QuranRAGEngine {
  constructor(graph) {
    this.passages = (graph.nodes || []).filter((n) => n.type === "passage");
    this.idf = new Map();
    this.vectors = [];
    this.build();
  }

  tokenize(text) {
    return (text || "")
      .toLowerCase()
      .replace(/[\u064B-\u0652]/g, "")
      .replace(/[^\p{L}\p{N}\s]+/gu, " ")
      .split(/\s+/)
      .filter((t) => t.length >= 2);
  }

  build() {
    const df = new Map();
    const docs = this.passages.map((p) => {
      const scholars = (p.scholars || []).map((s) => `${s.name} ${s.note}`).join(" ");
      const text = [p.ref, p.title_en, p.title_ar, p.arabic, p.translation, p.history_en, p.history_ar, p.revelation, scholars, p.video_hook].join(" ");
      const toks = this.tokenize(text);
      new Set(toks).forEach((t) => df.set(t, (df.get(t) || 0) + 1));
      return toks;
    });
    const N = Math.max(1, this.passages.length);
    df.forEach((c, t) => this.idf.set(t, Math.log((N + 1) / (c + 1)) + 1));
    this.vectors = docs.map((toks) => this.toVec(toks));
  }

  toVec(toks) {
    const tf = new Map();
    toks.forEach((t) => tf.set(t, (tf.get(t) || 0) + 1));
    const vec = new Map();
    let sum = 0;
    tf.forEach((c, t) => {
      const w = c * (this.idf.get(t) || 1);
      vec.set(t, w);
      sum += w * w;
    });
    return { vec, norm: Math.sqrt(sum) || 1 };
  }

  search(query, topK = 3) {
    const qToks = this.tokenize(query);
    if (!qToks.length) return this.passages.slice(0, topK).map((p) => ({ passage: p, score: 10 }));
    const qv = this.toVec(qToks);
    return this.passages
      .map((passage, i) => {
        const dv = this.vectors[i];
        let dot = 0;
        qv.vec.forEach((w, t) => { if (dv.vec.has(t)) dot += w * dv.vec.get(t); });
        return { passage, score: Math.round((dot / (qv.norm * dv.norm)) * 100) };
      })
      .filter((x) => x.score > 2)
      .sort((a, b) => b.score - a.score)
      .slice(0, topK);
  }
}

window.QuranRAGEngine = QuranRAGEngine;
