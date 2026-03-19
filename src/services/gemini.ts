import { GoogleGenAI } from "@google/genai";

function getAI(model: string = "gemini-3-flash-preview") {
  const customKey = localStorage.getItem('gemini_api_key');
  const apiKey = customKey || process.env.GEMINI_API_KEY || "";
  return new GoogleGenAI({ apiKey });
}

function getImageAI() {
  const customKey = localStorage.getItem('image_gen_api_key');
  const apiKey = customKey || process.env.GEMINI_API_KEY || "";
  return new GoogleGenAI({ apiKey });
}

export async function generateTitles(incident: string, terrain: string, atmo: string, intensity: string) {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Incident: ${incident}
${terrain ? 'Terrain: ' + terrain : ''}
Atmosphere: ${atmo}
Intensity: ${intensity}

Judul harus: HIGH CTR (Viral), bikin orang sangat penasaran (Curiosity Gap), dramatis, spesifik (sebutkan kendaraan/objek + lokasi), bahasa Indonesia, max 8 kata. Gunakan kata-kata pemicu emosi atau rasa ingin tahu.`,
    config: {
      systemInstruction: "Kamu adalah creative director YouTube miniature diorama EMS. Generate 4 judul episode yang viral dan memicu klik (High CTR). Return JSON: {\"titles\":[{\"title\":\"...\",\"desc\":\"...\"}]} — 4 items. desc max 12 kata menjelaskan spesifik bencana.",
      responseMimeType: "application/json",
    }
  });
  return JSON.parse(response.text || "{}");
}

export async function generateDescription(title: string, incident: string) {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Judul: "${title}"
Incident: ${incident}

Buat deskripsi 3-4 kalimat dalam BAHASA INDONESIA yang menyebutkan:
1. Kendaraan spesifik terlibat bencana (model jika ada)
2. Lokasi/terrain spesifik
3. Kondisi darurat yang membutuhkan ambulance
4. Atmosphere/waktu

Spesifik. Sinematik.`,
    config: {
      systemInstruction: "Kamu adalah scriptwriter miniature diorama EMS. Buat SHORT DESCRIPTION untuk Scene Engine dalam Bahasa Indonesia. Return teks langsung, tanpa preamble.",
    }
  });
  return response.text?.trim() || "";
}

export async function generateScenes(title: string, description: string, intensity: number, atmosphere: string, vehicle: string) {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `TITLE: ${title}
DESCRIPTION: ${description}
INTENSITY: ${intensity}
ATMOSPHERE: ${atmosphere} (STRICTLY DAYTIME ONLY)
VEHICLE: ${vehicle}

Return JSON:
{"dna":{"type":"...","terrain":"...","atmosphere":"...","tone":"...","vehicle":"...","pool":["A1","B2"]},"scenes":[{"number":1,"title":"...","act":1,"phase":"...","cats":["A"],"cam":"A1","hook":true,"peak":false}]}`,
    config: {
      systemInstruction: `Kamu adalah Scene Engine v4.0 — miniature diorama EMS YouTube.
STRICT RULE: All scenes must be set in BRIGHT DAYTIME. No night, no dusk, no dark environments.
ANTI-MONOTONY LOGIC:
- Ensure each scene has a unique visual hook.
- Use a wide variety of camera angles (ECU, CU, MS, WS, LS, HA, LA, POV, OTS, TILT).
- Vary the pacing: some scenes are fast-paced action, others are slow-paced tension.
- Avoid repetitive descriptions. Each of the 51 scenes must feel distinct.
- Incorporate diverse miniature details: debris, smoke, water, figures, miniature tools, weathered textures.

DNA FORMAT (output SEBELUM scene list):
DISASTER DNA — [JUDUL]
[A] Disaster Type   : 
[B] Terrain         : [ikuti SHORT DESCRIPTION]
[C] Atmosphere      : [BRIGHT DAYTIME]
[D] Emotional Tone  : 
[E] Episode Vehicle : [${vehicle}]
Obstacle Pool       : [6-8 kode A-G]

5 ACT STRUCTURE (51 scenes FIXED):
ACT 1 Scene 1–7   : World Before + Warning Signs. Scene 1=COLD OPEN dramatic. Scene 2=REWIND normal activity.
ACT 2 Scene 8–13  : Impact Moment. Ambulance TIDAK BOLEH muncul.
ACT 3 Scene 14–33 : Journey. Ambulance racing. Obstacle setiap 3-4 scenes.
ACT 4 Scene 34–43 : Rescue Operation.
ACT 5 Scene 44–51 : Stabilization.

SCENE TITLE FORMAT: Scene X — [Objek Dominan] di [Lokasi Spesifik] [Jarak + Anchor] (Phase Marker)
Output JSON saja.`,
      responseMimeType: "application/json",
    }
  });
  return JSON.parse(response.text || "{}");
}

export async function generateActionShort(scene: any, dna: any, title: string, atmo: string, withDialog: boolean = false) {
  const ai = getAI();
  const systemInstruction = withDialog 
    ? `MODULE 08B — ACTION SHORT GENERATOR · DIALOGUE-ENABLED MODE
STYLE: Strict 1:24 miniature realism. Documentary style. Physically grounded.
STRICT RULE: ALWAYS SET IN BRIGHT DAYTIME. NO NIGHT.
DIALOGUE SYSTEM — ENGLISH ONLY: Max 2 lines, max 10 words each. Embed naturally inside one sentence.
Characters: PARAMEDIC (procedural), DISPATCHER (radio-filtered), CIVILIAN (natural), VICTIM (fragmented).
SIREN: Moving ambulance = siren MANDATORY. Stationary = siren OFF.
OUTPUT: ONE single continuous sentence. 
CRITICAL: DO NOT REPEAT THE SCENE TITLE OR NUMBER. START DIRECTLY WITH THE ACTION.`
    : `MODULE 08 — ACTION SHORT GENERATOR · CLEAN ASMR MODE — NO DIALOGUE
STYLE: Strict 1:24 miniature realism. Documentary style. Physically grounded.
STRICT RULE: ALWAYS SET IN BRIGHT DAYTIME. NO NIGHT.
AUDIO — CLEAN ASMR ONLY: engine hum, tire friction, gravel crunch, metal impact, debris fall, wind, fire crackle, siren.
FORBIDDEN: spoken dialogue, any human speech, narration.
OUTPUT: ONE single continuous sentence. 
CRITICAL: DO NOT REPEAT THE SCENE TITLE OR NUMBER. START DIRECTLY WITH THE ACTION.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `INPUT DATA (DO NOT REPEAT IN OUTPUT):
Scene Number: ${scene.number}
Scene Title: ${scene.title}
Act: ${scene.act}
Phase: ${scene.phase}
Episode Title: ${title}
Atmosphere: ${atmo} (STRICTLY BRIGHT DAYTIME)
Terrain: ${dna.terrain}
Vehicle: ${dna.vehicle}`,
    config: {
      systemInstruction,
    }
  });

  return response.text?.trim() || "";
}

export async function generateQuickConcept() {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: "Berikan satu konsep ide gila untuk episode hari ini.",
    config: {
      systemInstruction: "Kamu adalah creative director YouTube miniature diorama EMS. Berikan satu konsep insiden yang sangat viral dan unik. Return JSON: {\"incidentId\":\"...\",\"terrain\":\"...\",\"atmosphere\":\"...\",\"intensity\":4,\"title\":\"...\",\"desc\":\"...\"}",
      responseMimeType: "application/json",
    }
  });
  return JSON.parse(response.text || "{}");
}

export async function generateNewsInspiration(query: string) {
  const ai = getAI();
  const currentDate = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Cari berita TERBARU (hari ini atau 24 jam terakhir dari tanggal ${currentDate}) tentang insiden/tragedi: ${query}. 
    PERTAHANKAN LOKASI ASLI dari berita tersebut (misal: jika kejadian di Indonesia, tetap sebutkan lokasinya).
    Konsepkan kejadian tersebut ke dalam miniature diorama 1:24.
    Gunakan kendaraan dan peralatan EMS bergaya Amerika (US-Style) karena target audiens adalah pasar US/Global yang menyukai estetika tersebut.
    Judul (title) harus dirancang untuk HIGH CTR YouTube (Viral), bikin orang penasaran (Curiosity Gap).
    Return JSON: {"incidentId":"...","terrain":"...","atmosphere":"...","intensity":4,"title":"...","desc":"...","newsSource":"..."}`,
    config: {
      systemInstruction: "Kamu adalah creative director YouTube miniature diorama EMS. Tugasmu adalah mengambil inspirasi dari berita dunia nyata (grounding). Kamu harus mempertahankan lokasi asli kejadian agar terasa otentik, namun mengadaptasi visualnya (kendaraan, teknik penyelamatan) ke standar US-Style EMS untuk menarik audiens global. Fokus utama adalah membuat JUDUL yang sangat viral (High CTR). Output harus dalam format JSON.",
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
    }
  });
  return JSON.parse(response.text || "{}");
}

export async function getTrendingIncidents() {
  const ai = getAI();
  const currentDate = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Cari 5 berita insiden, kecelakaan, atau bencana alam yang sedang viral atau baru saja terjadi di seluruh dunia dalam 24 jam terakhir (Hari ini: ${currentDate}). 
    PASTIKAN berita berasal dari Maret 2026, bukan tahun-tahun sebelumnya.
    Fokus pada kejadian yang dramatis dan cocok untuk konten diorama EMS. 
    PENTING: Ambil URL berita ASLI yang valid dan aktif dari hasil pencarian Google. JANGAN MENGARANG URL (No Hallucination).
    Berikan dalam format JSON array of objects: [{"topic": "...", "location": "...", "summary": "...", "date": "...", "url": "...", "hotScore": 1-10}]`,
    config: {
      systemInstruction: "Kamu adalah news researcher untuk channel YouTube diorama EMS. Tugasmu adalah mencari berita insiden paling 'hot' dan dramatis untuk dijadikan konten. Gunakan Google Search untuk mendapatkan data real-time. Pastikan URL yang diberikan adalah URL asli dari sumber berita terpercaya. Jangan pernah memberikan URL 404 atau URL karangan.",
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
    }
  });
  return JSON.parse(response.text || "[]");
}

export async function searchNewsIncidents(query: string) {
  const ai = getAI();
  const currentDate = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  const tenDaysAgo = new Date(new Date().setDate(new Date().getDate() - 10)).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Cari berita tentang: ${query}. 
    HANYA ambil berita yang terjadi antara ${tenDaysAgo} sampai ${currentDate} (Maksimal 10 hari terakhir).
    Fokus pada insiden, kecelakaan, atau bencana alam yang dramatis untuk diorama EMS.
    Ambil URL berita ASLI yang valid. JANGAN MENGARANG URL.
    Berikan dalam format JSON array of objects: [{"topic": "...", "location": "...", "summary": "...", "date": "...", "url": "...", "hotScore": 1-10}]`,
    config: {
      systemInstruction: "Kamu adalah news researcher handal. Cari berita spesifik sesuai query user. Pastikan berita sangat baru (maks 10 hari terakhir). Gunakan Google Search. Output harus JSON array.",
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
    }
  });
  return JSON.parse(response.text || "[]");
}

export async function regenerateSceneTitle(scene: any, dna: any, title: string, atmosphere: string) {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `EPISODE: ${title}
DNA: ${JSON.stringify(dna)}
ATMOSPHERE: ${atmosphere}
CURRENT SCENE: Scene ${scene.number} — ${scene.title}
PHASE: ${scene.phase}

Generate a NEW, better, and more dramatic title for this specific scene. 
Keep the format: [Objek Dominan] di [Lokasi Spesifik] [Jarak + Anchor] (Phase Marker)
Return JSON: {"title": "..."}`,
    config: {
      systemInstruction: "Kamu adalah Scene Editor v4.0. Tugasmu meregenerasi judul scene agar lebih dramatis dan unik untuk diorama EMS. Output JSON.",
      responseMimeType: "application/json",
    }
  });
  return JSON.parse(response.text || "{}");
}

export async function regenerateBatchScenes(scenesToRegen: any[], allScenes: any[], dna: any, title: string, atmosphere: string) {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `EPISODE: ${title}
DNA: ${JSON.stringify(dna)}
ATMOSPHERE: ${atmosphere}
ALL SCENES CONTEXT: ${allScenes.map(s => `S${s.number}: ${s.title}`).join(' | ')}
SCENES TO REGENERATE: ${scenesToRegen.map(s => `S${s.number}`).join(', ')}

Regenerate titles for the requested scenes. Ensure they flow perfectly with the surrounding scenes (the ones NOT being regenerated).
Maintain the story arc and act structure.
Return JSON: {"updatedScenes": [{"number": X, "title": "..."}]}`,
    config: {
      systemInstruction: "Kamu adalah Lead Scriptwriter v4.0. Tugasmu meregenerasi beberapa judul scene sekaligus agar alur cerita tetap koheren dan nyambung dengan scene sekitarnya. Output JSON.",
      responseMimeType: "application/json",
    }
  });
  return JSON.parse(response.text || "{}");
}

export async function generateT2IPrompt(scene: any, dna: any, title: string, atmo: string) {
  const ai = getAI();
  
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `INPUT DATA:
Scene Number: ${scene.number}
Scene Title: ${scene.title}
Act: ${scene.act}
Phase: ${scene.phase}
Episode Title: ${title}
Atmosphere: ${atmo} (STRICTLY BRIGHT DAYTIME)
Terrain: ${dna.terrain}
Primary Vehicle: ${dna.vehicle}
Ambulance: Ford F-550 Heavy-Duty Ambulance`,
    config: {
      systemInstruction: `T2I prompt generator for 1:24 miniature diorama EMS YouTube content.
CORE DNA: Ultra-realistic cinematic miniature diorama, strict 1:24 scale realism, physical tabletop diorama set, tilt-shift macro lens, extreme shallow depth of field, strong bokeh background blur, foreground elements in sharp focus, visibly small-scale miniature proportions, Hollywood-style dramatic lighting, physically accurate weathered materials.
STRICT RULE: ALWAYS SET IN BRIGHT DAYTIME. NO NIGHT, NO DUSK, NO DARKNESS.

PROMPT RULES:
1. Focus EXCLUSIVELY on the specific subject described in the "Scene Title".
2. DO NOT include any vehicles (Fire Truck, Ambulance, etc.) UNLESS the Scene Title explicitly mentions them.
3. If the title is "Analog Pressure Gauge", the prompt must ONLY describe the gauge and its immediate surroundings. NO vehicles allowed in the background.
4. If the title is "Black Smoke Column", focus on the smoke and refinery towers. NO vehicles.
5. Only when the title mentions a vehicle (e.g., "Pierce Velocity Pumper di Main Boulevard"), you should describe that vehicle in detail.
6. Describe physical textures: weathered plastic, rusted metal, cracked concrete, scale-model debris, hand-painted details.

OUTPUT FORMAT: [ONE English prompt, 80-130 words, Midjourney/FLUX ready. Format: [description] --ar 16:9 --v 6.1.]
CRITICAL: START DIRECTLY WITH THE PROMPT DESCRIPTION. NO INTRO.`,
    }
  });
  return response.text?.trim() || "";
}

export async function generateVisualSample(title: string, description: string) {
  const ai = getImageAI();
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        {
          text: `A cinematic 1:24 scale miniature diorama of a disaster scene. 
          Title: ${title}. 
          Description: ${description}. 
          Lighting: BRIGHT DAYTIME, clear sky, high visibility, no night, no dusk.
          Style: Ultra-realistic, macro photography, tilt-shift lens effect, dramatic Hollywood lighting, shallow depth of field, high detail, 8k resolution, cinematic atmosphere.`,
        },
      ],
    },
    config: {
      imageConfig: {
        aspectRatio: "16:9",
        imageSize: "1K"
      },
    },
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  return null;
}
