// Client-side Quran RAG Engine (TF-IDF + Cosine Similarity, EN + AR)
// Grounds answers strictly in the verified passages, tafsir summaries & historical context in window.QURAN_GRAPH.

class QuranRAGEngine {
  constructor(graph) {
    this.passages = (graph.nodes || []).filter((n) => n.type === "passage");
    this.idf = new Map();
    this.vectors = [];
    // Lightweight bilingual synonym groups for core Quranic concepts
    this.synonyms = {
      forgive: ["forgiveness", "forgiving", "pardon", "mercy", "مغفره", "غفور", "يغفر", "عفو"],
      forgiveness: ["forgive", "forgiving", "pardon", "blame", "مغفره", "غفور", "يغفر", "عفو"],
      charity: ["sadaqah", "giving", "spend", "wealth", "waqf", "صدقه", "انفاق"],
      patience: ["patient", "sabr", "hardship", "adverse", "adversity", "صبر", "صابر"],
      sabr: ["patience", "patient", "hardship", "صبر"],
      gratitude: ["grateful", "shukr", "thank", "thankful", "شكر", "شكور"],
      shukr: ["gratitude", "grateful", "thank", "thankful", "شكر", "شكور"],
      parents: ["parent", "mother", "father", "mom", "dad", "والدين", "والدتي", "بر"],
      dua: ["prayer", "supplication", "call", "called", "دعاء", "دعا"],
      mercy: ["merciful", "kindness", "compassion", "رحمه", "رحيم", "ارحم"],
      صبر: ["اصبر", "الصبر", "صبرا", "patience", "sabr"],
      شكر: ["اشكر", "شكرا", "الشكر", "الشكور", "gratitude", "shukr"],
      عفو: ["يغفر", "غفور", "forgiveness", "forgive"],
      رحمه: ["رحيم", "ارحم", "الراحمين", "mercy", "merciful"],
      صدقه: ["ينفقون", "سبع", "سنابل", "charity", "sadaqah"],
      والدين: ["بوالدتي", "وبالوالدين", "parents", "mother"],
    };
    this.build();
  }

  normalizeArabic(text) {
    return (text || "")
      .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, "")
      .replace(/[أإآٱ]/g, "ا")
      .replace(/ى/g, "ي")
      .replace(/ة/g, "ه");
  }

  stemToken(tok) {
    // Strip Arabic definite article ال / وال / بال / لل when stem remains meaningful
    if (/^[\u0600-\u06FF]+$/.test(tok)) {
      if (tok.length > 4 && (tok.startsWith("وال") || tok.startsWith("بال") || tok.startsWith("كال") || tok.startsWith("فال"))) {
        return tok.slice(3);
      }
      if (tok.length > 3 && tok.startsWith("ال")) return tok.slice(2);
      if (tok.length > 3 && tok.startsWith("لل")) return tok.slice(2);
      if (tok.length > 3 && /^[وفبل]/.test(tok)) return tok.slice(1);
      return tok;
    }
    // Very light English suffix stemming for search recall
    if (tok.length > 6 && tok.endsWith("ness")) return tok.slice(0, -4);
    if (tok.length > 5 && tok.endsWith("ing")) return tok.slice(0, -3);
    if (tok.length > 5 && tok.endsWith("ed")) return tok.slice(0, -2);
    if (tok.length > 4 && tok.endsWith("s") && !tok.endsWith("ss")) return tok.slice(0, -1);
    return tok;
  }

  tokenize(text, expandSynonyms = false) {
    const raw = this.normalizeArabic(String(text || "").toLowerCase())
      .replace(/[^\p{L}\p{N}\s]+/gu, " ")
      .split(/\s+/)
      .filter((t) => t.length >= 2);
    const out = [];
    for (const t of raw) {
      out.push(t);
      const st = this.stemToken(t);
      if (st && st !== t && st.length >= 2) out.push(st);
      if (expandSynonyms) {
        const syn = this.synonyms[t] || this.synonyms[st];
        if (syn) {
          for (const s of syn) {
            out.push(s);
            const sst = this.stemToken(s);
            if (sst && sst !== s) out.push(sst);
          }
        }
      }
    }
    return out;
  }

  build() {
    const df = new Map();
    const docs = this.passages.map((p) => {
      const scholars = (p.scholars || []).map((s) => `${s.name} ${s.note}`).join(" ");
      // Boost ref & titles gently by repeating once
      const text = [
        p.ref, p.ref, p.title_en, p.title_en, p.title_ar, p.title_ar,
        p.arabic, p.highlight || "", p.translation, p.history_en, p.history_ar,
        p.revelation, scholars, p.video_hook
      ].join(" ");
      const toks = this.tokenize(text, false);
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

  search(query, topK = 4) {
    const qToks = this.tokenize(query, true);
    if (!qToks.length) return this.passages.slice(0, topK).map((p) => ({ passage: p, score: 10 }));
    const qv = this.toVec(qToks);
    return this.passages
      .map((passage, i) => {
        const dv = this.vectors[i];
        let dot = 0;
        qv.vec.forEach((w, t) => { if (dv.vec.has(t)) dot += w * dv.vec.get(t); });
        return { passage, score: Math.round((dot / (qv.norm * dv.norm)) * 100) };
      })
      .filter((x) => x.score > 1)
      .sort((a, b) => b.score - a.score)
      .slice(0, topK);
  }
}

window.QuranRAGEngine = QuranRAGEngine;
