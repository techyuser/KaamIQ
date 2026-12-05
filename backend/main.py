from http.server import HTTPServer, BaseHTTPRequestHandler
import json
import os
import re
import urllib.request
import urllib.error


def _load_env_files():
    base_dir = os.path.dirname(os.path.abspath(__file__))
    for env_path in (os.path.join(base_dir, ".env"), os.path.join(os.path.dirname(base_dir), ".env")):
        if os.path.isfile(env_path):
            with open(env_path, "r", encoding="utf-8") as f:
                for line in f:
                    line = line.strip()
                    if not line or line.startswith("#") or "=" not in line:
                        continue
                    k, v = line.split("=", 1)
                    k = k.strip()
                    v = v.strip().strip('"').strip("'")
                    if k and k not in os.environ:
                        os.environ[k] = v


_load_env_files()

KNOWLEDGE_BASE = [
    {
        "id": "kb-1",
        "category": "Fall Protection",
        "title": "Working at Heights & Scaffolding Safety",
        "titleHi": "ऊंचाई पर काम करना और मचान सुरक्षा",
        "content": "Mandatory use of full-body harnesses for work above 2 meters. Scaffolding must be inspected daily by a certified supervisor and tagged with Green (Safe) or Red (Unsafe) tags.",
        "contentHi": "2 मीटर से ऊपर के काम के लिए फुल-बॉडी हार्ネス का उपयोग अनिवार्य। मचान की दैनिक जांच प्रमाणित पर्यवेक्षक द्वारा की जानी चाहिए।",
        "standards": "IS 4912:1978 / OSHA 1926.501",
    },
    {
        "id": "kb-2",
        "category": "Electrical Safety",
        "title": "Lockout/Tagout (LOTO) & Live Wire Handling",
        "titleHi": "लॉकआउट/टैगआउट और लाइव वायर हैंडलिंग",
        "content": "Always isolate electrical panels before maintenance. Use insulated tools tested to 1000V. Never work on wet concrete with uninsulated equipment.",
        "contentHi": "रखरखाव से पहले हमेशा बिजली के पैनल को अलग करें। 1000V पर परीक्षण किए गए इंसुलेटेड उपकरणों का उपयोग करें।",
        "standards": "IS 5216 / OSHA 1926.416",
    },
    {
        "id": "kb-3",
        "category": "Personal Protective Equipment",
        "title": "Mandatory PPE for Construction Sites",
        "titleHi": "निर्माण स्थलों के लिए अनिवार्य पीपीई",
        "content": "Every worker must wear IS/CE certified safety helmets, high-visibility reflective vests, steel-toe safety boots, and impact-resistant eye protection.",
        "contentHi": "प्रत्येक कार्यकर्ता को आईएस/सीई प्रमाणित सुरक्षा हेलमेट, हाई-विजिबिलिटी वेस्ट, स्टील-टो बूट पहनने चाहिए।",
        "standards": "IS 2925 / IS 15298",
    },
    {
        "id": "kb-4",
        "category": "Excavation & Trenching",
        "title": "Trench Shoring & Soil Stability",
        "titleHi": "खाई की सुरक्षा और मिट्टी की स्थिरता",
        "content": "Excavations deeper than 1.5 meters require shoring, sloping, or trench boxing to prevent cave-ins. Keep excavated soil at least 1 meter away from edge.",
        "contentHi": "1.5 मीटर से अधिक गहरी खुदाई के लिए किनारों को सहारा देना आवश्यक है। खोदी गई मिट्टी को किनारे से कम से कम 1 मीटर दूर रखें।",
        "standards": "IS 3764 / OSHA 1926.651",
    },
]

HAZARDS = [
    {"id": "h1", "category": "Fall from Height", "severity": "Critical", "desc": "Working on unguardrailed scaffolding or platforms above 2 meters.", "standard": "IS 4912 / OSHA 1926.501"},
    {"id": "h2", "category": "Electrical Shock", "severity": "Critical", "desc": "Exposed live wires or damaged portable tool cables.", "standard": "IS 5216 / OSHA 1926.416"},
    {"id": "h3", "category": "Excavation Cave-in", "severity": "Critical", "desc": "Unshored trenches deeper than 1.5 meters.", "standard": "IS 3764 / OSHA 1926.651"},
    {"id": "h4", "category": "Falling Objects", "severity": "Medium", "desc": "Unsecured bricks, tools, or materials on elevated platforms.", "standard": "IS 12254 / OSHA 1926.502"},
]

CHECKLISTS = [
    {"id": "c1", "title": "Daily Scaffolding & Fall Protection Inspection", "completed": False, "category": "Height Safety"},
    {"id": "c2", "title": "Electrical Panel Lockout / Tagout (LOTO) Verification", "completed": True, "category": "Electrical"},
    {"id": "c3", "title": "Excavation Shoring & Soil Slope Stability Check", "completed": False, "category": "Excavation"},
    {"id": "c4", "title": "PPE Compliance Check (Helmets, Harnesses, Boots)", "completed": True, "category": "PPE"},
    {"id": "c5", "title": "Fire Extinguisher & Emergency Exit Obstruction Check", "completed": False, "category": "Environmental"},
]


_HINGLISH_MARKERS = {
    "mujhe", "mera", "mere", "kya", "hai", "hain", "karna", "karne", "kaise",
    "ka", "ki", "ke", "ko", "se", "par", "mein", "me", "aur", "ya", "nahi",
    "chahiye", "hota", "hoti", "batao", "bataiye", "kaam", "sariya", "bijli",
    "khudai", "machan", "utha", "utarna", "unloading", "lagana", "pehenna",
}


def _detect_reply_language(task_description: str, selected_language: str) -> tuple[str, str]:
    """Return (lang_key, prompt_instruction) matching the user's input language."""
    if re.search(r"[\u0900-\u097F]", task_description):
        return "hi", "Hindi (Devanagari script only, simple and clear for site workers)"

    sel = (selected_language or "").lower()
    words = set(re.findall(r"[a-zA-Z]+", task_description.lower()))
    is_hinglish_text = bool(words & _HINGLISH_MARKERS)

    if sel == "hi-in":
        return "hi", "Hindi (Devanagari script)"
    if sel == "en-in":
        return "en", "clear, simple English"
    if sel == "hinglish":
        if is_hinglish_text:
            return "hinglish", "Hinglish (natural Hindi written in Roman/English script)"
        return "en", "clear, simple English (since the user asked in English)"

    lang_map = {
        "mr-in": ("mr", "Marathi"),
        "gu-in": ("gu", "Gujarati"),
        "ta-in": ("ta", "Tamil"),
        "te-in": ("te", "Telugu"),
        "bn-in": ("bn", "Bengali"),
        "kn-in": ("kn", "Kannada"),
    }
    return lang_map.get(sel, ("en", "clear, simple English"))


def _build_ai_prompt(task_description: str, profession: str, language: str) -> str:
    _, target_lang = _detect_reply_language(task_description, language)
    role_text = profession or "construction worker"
    return (
        "You are KaamIQ, an expert Indian & international construction safety AI assistant (IS codes & OSHA).\n"
        f"User profession: {role_text}\n"
        f"Reply language: {target_lang}\n"
        f"Task / Question: {task_description}\n\n"
        "IMPORTANT: Write ALL hazards and preventive_controls in the exact Reply language specified above.\n"
        "Respond ONLY with valid JSON matching this exact schema:\n"
        "{\n"
        '  "risk_level": "CRITICAL" | "HIGH" | "MEDIUM" | "LOW",\n'
        '  "hazards": ["3 to 4 concise bullet-point hazards specific to this exact task"],\n'
        '  "preventive_controls": ["3 to 5 actionable bullet-point safety controls tailored to the user profession"],\n'
        '  "knowledge_reference": "Relevant IS / OSHA standard code",\n'
        '  "escalation_required": true | false\n'
        "}"
    )


def _extract_json(text: str):
    text = text.strip()
    if text.startswith("```"):
        lines = text.splitlines()
        if len(lines) >= 3:
            text = "\n".join(lines[1:-1]).strip()
    return json.loads(text)


def evaluate_with_ai(task_description: str, profession: str, language: str):
    prompt = _build_ai_prompt(task_description, profession, language)

    # 1. Try Gemini API
    gemini_key = os.environ.get("GEMINI_API_KEY") or os.environ.get("GOOGLE_API_KEY")
    if gemini_key:
        candidate_models = [
            os.environ.get("GEMINI_MODEL") or "gemini-3.5-flash-lite",
            "gemini-3.5-flash",
            "gemini-3.6-flash",
            "gemini-flash-latest",
        ]
        for gemini_model in dict.fromkeys(candidate_models):
            try:
                url = f"https://generativelanguage.googleapis.com/v1beta/models/{gemini_model}:generateContent?key={gemini_key}"
                payload = {
                    "contents": [{"parts": [{"text": prompt}]}],
                    "generationConfig": {"responseMimeType": "application/json", "temperature": 0.2},
                }
                req = urllib.request.Request(
                    url,
                    data=json.dumps(payload).encode("utf-8"),
                    headers={"Content-Type": "application/json"},
                    method="POST",
                )
                with urllib.request.urlopen(req, timeout=15) as resp:
                    data = json.loads(resp.read().decode("utf-8"))
                    raw_text = data["candidates"][0]["content"]["parts"][0]["text"]
                    parsed = _extract_json(raw_text)
                    parsed["source"] = f"ai-gemini ({gemini_model})"
                    return parsed
            except Exception as exc:
                print(f"[KaamIQ] Gemini ({gemini_model}) failed: {exc}")

    # 2. Try OpenAI / Groq API
    openai_key = os.environ.get("OPENAI_API_KEY") or os.environ.get("GROQ_API_KEY")
    if openai_key:
        is_groq = bool(os.environ.get("GROQ_API_KEY")) and not os.environ.get("OPENAI_API_KEY")
        url = "https://api.groq.com/openai/v1/chat/completions" if is_groq else "https://api.openai.com/v1/chat/completions"
        model = os.environ.get("AI_MODEL") or ("llama-3.3-70b-versatile" if is_groq else "gpt-4o-mini")
        try:
            payload = {
                "model": model,
                "messages": [{"role": "user", "content": prompt}],
                "temperature": 0.2,
                "response_format": {"type": "json_object"},
            }
            req = urllib.request.Request(
                url,
                data=json.dumps(payload).encode("utf-8"),
                headers={"Content-Type": "application/json", "Authorization": f"Bearer {openai_key}"},
                method="POST",
            )
            with urllib.request.urlopen(req, timeout=15) as resp:
                data = json.loads(resp.read().decode("utf-8"))
                raw_text = data["choices"][0]["message"]["content"]
                parsed = _extract_json(raw_text)
                parsed["source"] = "ai-groq" if is_groq else "ai-openai"
                return parsed
        except Exception as exc:
            print(f"[KaamIQ] OpenAI/Groq AI call failed, trying next provider: {exc}")

    # 3. Try Local Ollama
    try:
        with urllib.request.urlopen("http://localhost:11434/api/tags", timeout=1) as tag_resp:
            tags = json.loads(tag_resp.read().decode("utf-8"))
            models = [m["name"] for m in tags.get("models", [])]
        if models:
            ollama_model = os.environ.get("OLLAMA_MODEL") or models[0]
            payload = {
                "model": ollama_model,
                "messages": [{"role": "user", "content": prompt}],
                "stream": False,
                "format": "json",
            }
            req = urllib.request.Request(
                "http://localhost:11434/api/chat",
                data=json.dumps(payload).encode("utf-8"),
                headers={"Content-Type": "application/json"},
                method="POST",
            )
            with urllib.request.urlopen(req, timeout=25) as resp:
                data = json.loads(resp.read().decode("utf-8"))
                raw_text = data["message"]["content"]
                parsed = _extract_json(raw_text)
                parsed["source"] = f"ai-ollama ({ollama_model})"
                return parsed
    except Exception:
        pass

    return None


class SafetyAPIHandler(BaseHTTPRequestHandler):
    def _send_json(self, status_code, payload):
        self.send_response(status_code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.end_headers()
        self.wfile.write(json.dumps(payload).encode("utf-8"))

    def _read_json(self):
        content_length = int(self.headers.get("Content-Length", 0))
        body = self.rfile.read(content_length) if content_length > 0 else b"{}"
        try:
            return json.loads(body.decode("utf-8") or "{}")
        except json.JSONDecodeError:
            return {}

    def do_GET(self):
        if self.path in ("/", "/api/v1"):
            self._send_json(200, {"status": "online", "product": "KaamIQ Safety Intelligence API", "version": "1.0.0"})
        elif self.path == "/api/v1/knowledge":
            self._send_json(200, KNOWLEDGE_BASE)
        elif self.path == "/api/v1/hazards":
            self._send_json(200, HAZARDS)
        elif self.path == "/api/v1/checklists":
            self._send_json(200, CHECKLISTS)
        else:
            self._send_json(404, {"error": "Not found"})

    def do_POST(self):
        if self.path == "/api/v1/assessments/evaluate":
            data = self._read_json()
            raw_desc = data.get("task_description", "")
            desc = raw_desc.lower()
            profession = data.get("profession", "").lower()
            language = data.get("language", "")

            ai_result = evaluate_with_ai(raw_desc, profession, language)
            if ai_result and isinstance(ai_result.get("hazards"), list) and isinstance(ai_result.get("preventive_controls"), list):
                self._send_json(200, ai_result)
                return

            if any(k in desc for k in ("height", "drilling", "scaffolding", "ladder", "roof", "machan", "ऊंचाई", "मचान")):
                result = {
                    "risk_level": "CRITICAL",
                    "hazards": [
                        "Fall from height (> 2 meters)",
                        "Unsecured platform or scaffolding instability",
                        "Falling tools or materials onto workers below",
                    ],
                    "preventive_controls": [
                        "Wear a full-body safety harness anchored to a certified structural lifeline.",
                        "Verify the scaffolding tag is green and inspected within the last 24 hours.",
                        "Install guardrails, mid-rails, and toe boards before work commences.",
                        "Use tool lanyards and barricade the drop zone below.",
                    ],
                    "knowledge_reference": "IS 4912:1978 / OSHA 1926.501",
                    "escalation_required": True,
                }
            elif any(k in desc for k in ("electrical", "wire", "power", "shock", "panel", "cable", "bijli", "बिजली", "करंट")):
                result = {
                    "risk_level": "CRITICAL",
                    "hazards": [
                        "Severe electrical shock or electrocution",
                        "Arc flash and thermal burns",
                        "Exposed live wire or wet-surface contact",
                    ],
                    "preventive_controls": [
                        "Isolate power supply and apply Lockout/Tagout (LOTO) before starting.",
                        "Verify zero voltage with a calibrated tester before touching conductors.",
                        "Use 1000V insulated tools, dielectric gloves, and rubber-soled boots.",
                        "Ensure ELCB/RCCB (30 mA) protection on all temporary site circuits.",
                    ],
                    "knowledge_reference": "IS 5216 / OSHA 1926.416",
                    "escalation_required": True,
                }
            elif any(k in desc for k in ("steel", "unloading", "loading", "crane", "rigging", "lifting", "rebar", "sariya", "सरिया", "heavy", "truck", "load")):
                result = {
                    "risk_level": "HIGH",
                    "hazards": [
                        "Crushing or pinch-point injury from shifting heavy steel bundles",
                        "Suspended load drop due to sling, shackle, or crane failure",
                        "Sharp-edge hand lacerations and severe back/musculoskeletal strain",
                    ],
                    "preventive_controls": [
                        "Use a certified crane/hoist for heavy steel—inspect wire ropes, slings, and shackles before lifting.",
                        "Maintain a strict exclusion zone; never stand under or in the swing path of suspended loads.",
                        "Use two tag lines to guide steel bundles and wear cut-resistant gloves with steel-toe boots.",
                        "Stack unloaded steel on level timber dunnage with side chocks to prevent rolling.",
                    ],
                    "knowledge_reference": "IS 13367 / OSHA 1926.251 (Material Handling & Rigging)",
                    "escalation_required": True,
                }
            elif any(k in desc for k in ("excavation", "trench", "digging", "pit", "khudai", "खुदाई", "mitti", "soil")):
                result = {
                    "risk_level": "CRITICAL",
                    "hazards": [
                        "Trench wall collapse or soil cave-in",
                        "Underground utility strike (electric cables, gas, or water lines)",
                        "Workers or equipment falling into open excavation",
                    ],
                    "preventive_controls": [
                        "Install shoring, sloping, or trench boxes for excavations deeper than 1.5 meters.",
                        "Scan and mark underground utilities before any mechanical or manual digging.",
                        "Keep excavated soil and heavy machinery at least 1 meter back from the edge.",
                        "Provide rigid barricades, warning lights, and a safe ladder within 7.5 meters.",
                    ],
                    "knowledge_reference": "IS 3764 / OSHA 1926.651",
                    "escalation_required": True,
                }
            elif any(k in desc for k in ("weld", "welding", "cutting", "grinder", "grinding", "hot work", "cylinder", "gas", "spark", "वेल्डिंग")):
                result = {
                    "risk_level": "HIGH",
                    "hazards": [
                        "Fire or explosion from sparks near flammable materials or gas cylinders",
                        "Arc eye (UV radiation), thermal burns, and flying metal/grinding particles",
                        "Toxic welding fume inhalation in poorly ventilated spaces",
                    ],
                    "preventive_controls": [
                        "Obtain a Hot Work Permit and keep a charged ABC fire extinguisher within 5 meters.",
                        "Wear an auto-darkening welding helmet, face shield, leather apron, and welding gloves.",
                        "Clear combustibles within 11 meters or cover them with fire-retardant blankets.",
                        "Chain gas cylinders upright with flashback arrestors fitted on regulators.",
                    ],
                    "knowledge_reference": "IS 818 / OSHA 1926.352",
                    "escalation_required": False,
                }
            elif any(k in desc for k in ("concrete", "cement", "mixing", "pouring", "slab", "plaster", "masala", "मसाला", "सीमेंट")):
                result = {
                    "risk_level": "MEDIUM",
                    "hazards": [
                        "Alkaline chemical burns and skin dermatitis from wet cement",
                        "Silica dust inhalation during dry cement handling",
                        "Formwork or centering collapse during concrete pouring",
                    ],
                    "preventive_controls": [
                        "Wear alkali-resistant rubber/nitrile gloves, waterproof gumboots, and splash goggles.",
                        "Use an N95 respirator when opening or mixing dry cement bags.",
                        "Inspect centering props, bracing, and base plates before starting the pour.",
                    ],
                    "knowledge_reference": "IS 456 / OSHA 1926.701",
                    "escalation_required": False,
                }
            else:
                result = {
                    "risk_level": "MEDIUM",
                    "hazards": [
                        "Manual handling strain and struck-by site equipment hazards",
                        "Slip, trip, and fall hazards from uneven surfaces or debris",
                        "Falling debris or overhead tool hazards in active work zones",
                    ],
                    "preventive_controls": [
                        "Conduct a 2-minute pre-task toolbox talk with the crew before starting.",
                        "Wear mandatory PPE: IS-certified helmet, high-visibility vest, gloves, and steel-toe boots.",
                        "Keep walkways clear, barricade active work zones, and inspect tools before use.",
                    ],
                    "knowledge_reference": "IS 12254 / General Site Safety Standard",
                    "escalation_required": False,
                }

            profession_controls = {
                "supervisor": "Supervisor check: Verify Permit-to-Work (PTW) and brief the crew before work begins.",
                "safety_officer": "Safety Officer check: Log hazard audit, verify PPE compliance, and enforce stop-work authority if controls are missing.",
                "electrician": "Electrician role note: Confirm LOTO lock/tag ownership and test dead with a CAT III/IV meter.",
                "scaffolder": "Scaffolder role note: Sign and attach the Green/Red scaffold inspection tag after erection.",
                "rigger": "Rigger role note: Verify load weight against crane load chart and inspect sling angle before lift.",
                "welder": "Welder role note: Confirm Hot Work Permit validity and fire-watch coverage for 30 minutes post-work.",
                "mason": "Mason role note: Check scaffold plank load limit before stacking bricks or mortar.",
                "worker": "Worker role note: Stop work immediately and notify your supervisor if any PPE or tool is damaged.",
            }
            if profession in profession_controls:
                result["preventive_controls"].append(profession_controls[profession])
            result["source"] = "rule-fallback"

            self._send_json(200, result)
        elif self.path == "/api/v1/checklists/toggle":
            data = self._read_json()
            item_id = data.get("id")
            completed = bool(data.get("completed"))
            for item in CHECKLISTS:
                if item["id"] == item_id:
                    item["completed"] = completed
                    self._send_json(200, {"success": True, "id": item_id, "completed": completed})
                    return
            self._send_json(404, {"error": "Checklist item not found"})
        else:
            self._send_json(404, {"error": "Not found"})

    def do_OPTIONS(self):
        self.send_response(200)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()


if __name__ == "__main__":
    server = HTTPServer(("0.0.0.0", 8000), SafetyAPIHandler)
    print("KaamIQ Lightweight API Server running on port 8000...")
    server.serve_forever()
