# Hexabot Integration Design
**Date:** 2026-06-18  
**Project:** Trilogy Trading  
**Option Selected:** A — Hexabot + Ollama on Oracle Cloud Always Free

---

## Problem

The current Gemini AI integration (`@google/genai`) incurs ongoing API costs. The goal is to replace this with a free, self-hosted chatbot solution that runs 24/7 at $0/month.

---

## Solution Overview

Deploy the full Hexabot stack on Oracle Cloud's Always Free ARM VM (4 cores, 24GB RAM). Embed the Hexabot chat widget into the Trilogy Trading frontend via CDN script tags. Use Ollama for local LLM inference — no external API calls, no per-token cost.

```
Trilogy Trading (Firebase Hosting)
  └── index.html
        └── hexabot-chat-widget (CDN)
              └── HTTP → Oracle Cloud VM (:8080)
                          ├── Hexabot API (NestJS, :8080)
                          ├── Hexabot Admin Panel (:3000)
                          ├── MongoDB (Docker, :27017)
                          └── Ollama (:11434) ← phi3:mini or mistral:7b
```

---

## Components

### 1. Oracle Cloud VM
- **Shape:** VM.Standard.A1.Flex (Ampere ARM)
- **Resources:** 4 OCPUs, 24GB RAM, 50GB boot volume
- **OS:** Ubuntu 22.04 LTS
- **Open ports:** 22 (SSH), 8080 (API), 3000 (admin panel), 11434 (Ollama, internal only)
- **Cost:** $0/month (Oracle Always Free tier)

### 2. Hexabot Backend
- **Repo:** https://github.com/zexc66/Hexabot.git
- **Runtime:** Docker Compose (api + mongodb + frontend services)
- **API port:** 8080
- **Admin panel port:** 3000
- **Config:** `.env` with domain, CORS origins, JWT secret, MongoDB URI

### 3. Ollama (Free LLM)
- **Container:** `ollama/ollama` (Docker)
- **Model:** `phi3:mini` (2.2GB, fast) or `mistral:7b` (4.1GB, better quality)
- **Port:** 11434 (accessible only within Docker network)
- **Cost:** $0 — inference runs locally on the VM

### 4. Hexabot Chat Widget
- **Delivery:** jsDelivr CDN (`hexabot-chat-widget@2`)
- **Placement:** `index.html` before `</body>`
- **Config props:** `apiUrl`, `channel`, `token`
- **React conflict:** Widget bundles its own React UMD build — does not conflict with Vite/React 18 app since it mounts into a separate `#hb-chat-widget` div

---

## Data Flow

1. User opens Trilogy Trading site
2. Widget loads from CDN, connects to Hexabot API on Oracle VM
3. User sends message → API processes it
4. Hexabot checks flow builder rules; if AI response needed → calls Ollama internally
5. Ollama runs phi3/mistral locally → returns response
6. Response shown in widget chat bubble

---

## Environment Configuration (`.env` on VM)

| Key | Value |
|-----|-------|
| `APP_DOMAIN` | `http://<oracle-public-ip>:8080` |
| `MONGO_URI` | `mongodb://mongo:27017/hexabot` |
| `JWT_SECRET` | Random 32-char string |
| `CORS_ORIGINS` | Trilogy Trading production domain |
| `NLP_PROVIDER` | ollama |
| `OLLAMA_BASE_URL` | `http://ollama:11434` |

---

## Integration Point in Trilogy Trading

**File:** `index.html`  
**Change:** Add 4 script tags + 1 div before `</body>`. No changes to React components, no npm packages, no build changes.

```html
<!-- Pin to exact versions + SRI hashes to prevent CDN compromise -->
<link rel="stylesheet"
  href="https://cdn.jsdelivr.net/npm/hexabot-chat-widget@2.3.4/dist/style.css"
  integrity="sha256-AU2jfTPcu+esZ3dmuHF/3EWN6lQy928ofY006YoFfLc="
  crossorigin="anonymous"/>
<div id="hb-chat-widget"></div>
<script src="https://cdn.jsdelivr.net/npm/react@18.3.1/umd/react.production.min.js"
  integrity="sha256-2Unxw2h67a3O2shSYYZfKbF80nOZfn9rK/xTsvnUxN0="
  crossorigin="anonymous"></script>
<script src="https://cdn.jsdelivr.net/npm/react-dom@18.3.1/umd/react-dom.production.min.js"
  integrity="sha256-NfT5dPSyvNRNpzljNH+JUuNB+DkJ5EmCJ9Tia5j2bw0="
  crossorigin="anonymous"></script>
<script src="https://cdn.jsdelivr.net/npm/hexabot-chat-widget@2.3.4/dist/hexabot-widget.umd.js"
  integrity="sha256-Td8gwnPutf5c9b6wXzTYNLUZMnxJElxfC396jTLLHyo="
  crossorigin="anonymous"></script>
<script>
  ReactDOM.createRoot(document.getElementById('hb-chat-widget')).render(
    React.createElement(HexabotWidget, {
      apiUrl: 'http://<oracle-ip>:8080',
      channel: 'web-channel',
      token: '<token-from-admin>'
    })
  );
</script>
```

> **Note:** Verify SRI hashes on the VM before deploying — compute with:
> ```bash
> curl -s https://cdn.jsdelivr.net/npm/react@18.3.1/umd/react.production.min.js \
>   | openssl dgst -sha256 -binary | openssl base64 -A
> ```
> Run the same command for each CDN file and compare against the `integrity=` values above.

---

## Risks & Mitigations

| Risk | Mitigation |
|------|-----------|
| Oracle Cloud account requires credit card | Card is never charged for Always Free resources |
| ARM architecture may have Docker image issues | Hexabot's Docker images support `linux/arm64` (verified in Dockerfile) |
| Ollama cold start on small model | Pre-pull model during setup; phi3:mini loads in ~5s |
| Widget conflicts with existing React 18 app | Widget mounts in isolated div; UMD React is sandboxed |
| VM IP changes on restart | Assign a free Oracle Reserved Public IP |

---

## Cost Breakdown

| Item | Monthly Cost |
|------|-------------|
| Oracle Cloud ARM VM | $0 |
| Hexabot (AGPLv3) | $0 |
| Ollama + phi3/mistral | $0 |
| MongoDB (Docker) | $0 |
| jsDelivr CDN | $0 |
| **Total** | **$0** |

---

## Out of Scope

- SSL/HTTPS for the Hexabot API (can add Nginx + Let's Encrypt later as a follow-up)
- Removing existing Gemini code from `src/` (separate task)
- Custom widget theming to match Trilogy Trading brand colors
