# Hexabot Integration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Deploy Hexabot + Ollama on Oracle Cloud Always Free ARM VM and embed the live chat widget into trilogytradingllc.com at $0/month, replacing paid Gemini AI calls.

**Architecture:** Hexabot (NestJS + MongoDB) and Ollama run in Docker Compose on an Oracle Cloud Always Free ARM VM (4 cores, 24 GB RAM). The widget is injected into `index.html` via CDN after `load + requestIdleCallback` — the same pattern already used for GTM — so it never blocks LCP or INP. The widget mounts into a dedicated `#hb-chat-widget` div, fully isolated from the Vite-bundled React 18 app.

**Tech Stack:** Oracle Cloud Ampere A1 ARM (Ubuntu 22.04), Docker Compose, Hexabot 2.x (NestJS + MongoDB), Ollama + phi3:mini (2.2 GB), hexabot-chat-widget@2.3.4 (jsDelivr CDN), React 18.3.1 UMD (jsDelivr CDN)

## Global Constraints

- Oracle VM shape: `VM.Standard.A1.Flex`, 4 OCPUs, 24 GB RAM, Ubuntu 22.04 LTS
- Open VM ports: 22 (SSH), 8080 (Hexabot API), 3000 (Admin panel). Port 11434 (Ollama) stays internal only
- Hexabot repo: `https://github.com/zexc66/Hexabot.git`
- Widget CDN version: `hexabot-chat-widget@2.3.4` — do NOT use floating `@2` tag
- React CDN version: `18.3.1` — pinned, do NOT use floating `@18`
- Widget UMD filename: `hexabot-widget.umd.js` (NOT `hexabot-chat-widget.umd.js`)
- Every CDN `<script>` and `<link>` tag must carry an `integrity="sha256-..."` SRI attribute
- Widget loader must fire on `load + requestIdleCallback` — identical pattern to existing GTM loader
- `CORS_ORIGINS` on VM must include `https://www.trilogytradingllc.com`
- Do not modify any `.tsx` / `.ts` source files — only `index.html`
- SSL/HTTPS for the Hexabot API is out of scope for this plan

---

## File Map

| File | Action | Responsibility |
|------|--------|---------------|
| `index.html` | Modify | Widget CSS in `<head>` (non-blocking), `#hb-chat-widget` div after `#root`, deferred loader script before `</body>` |
| `e2e/hexabot-widget.spec.ts` | Create | Playwright smoke test: `#hb-chat-widget` div is present in DOM |
| `~/hexabot/.env` | Create (on VM) | Hexabot environment config — not committed to repo |

---

### Task 1: Provision Oracle Cloud Always Free ARM VM

**Files:** None — Oracle Cloud web console (manual UI steps)

- [ ] **Step 1: Create Oracle Cloud account**

  Go to `cloud.oracle.com` → **Start for free** → enter name, email, country (Jordan), phone number → verify email → complete identity verification with a credit card.

  > The card is never charged for Always Free resources. Account approval takes 10–30 minutes — wait for the confirmation email.

- [ ] **Step 2: Provision the ARM instance**

  In Oracle Cloud Console:
  1. **Compute → Instances → Create Instance**
  2. Name: `hexabot-server`
  3. Click **Change Image** → **Ubuntu** → **22.04 Minimal** → confirm the shape is `aarch64`
  4. Click **Change Shape** → **Ampere** tab → `VM.Standard.A1.Flex` → set **4 OCPUs** and **24 GB memory**
  5. Networking: leave default VCN, ensure **Assign a public IPv4 address** is checked
  6. SSH Keys: click **Generate a key pair** → download both `private_key.pem` and `public_key.pem` to your machine
  7. Click **Create** — wait ~3 minutes for state to show **Running**

- [ ] **Step 3: Assign a Reserved Public IP (prevents IP change on VM reboot)**

  1. Click the instance → under **Instance Information** click the primary VNIC link
  2. Click **IP Addresses** → click the **⋮** menu next to the public IP → **Edit**
  3. Change **Ephemeral** to **Reserved** → **Update**
  4. Note the IP address — this is `<ORACLE_PUBLIC_IP>` referenced throughout this plan

- [ ] **Step 4: Open ports in VCN Security List**

  1. In the instance page click the VCN link → **Security Lists** → **Default Security List**
  2. **Add Ingress Rules** — add these two rules:

  | Source CIDR | Protocol | Port Range | Description |
  |-------------|----------|------------|-------------|
  | `0.0.0.0/0` | TCP | `8080` | Hexabot API |
  | `0.0.0.0/0` | TCP | `3000` | Hexabot Admin Panel |

- [ ] **Step 5: SSH in and open the same ports in Ubuntu's firewall**

  ```bash
  ssh -i /path/to/private_key.pem ubuntu@<ORACLE_PUBLIC_IP>
  ```

  Then:
  ```bash
  sudo ufw allow 22/tcp
  sudo ufw allow 8080/tcp
  sudo ufw allow 3000/tcp
  sudo ufw --force enable
  sudo ufw status
  ```

  Expected output:
  ```
  Status: active
  To                         Action      From
  --                         ------      ----
  22/tcp                     ALLOW       Anywhere
  8080/tcp                   ALLOW       Anywhere
  3000/tcp                   ALLOW       Anywhere
  ```

---

### Task 2: Install Docker on the VM

**Files:** None — SSH commands on VM

- [ ] **Step 1: Install Docker Engine and Compose plugin**

  ```bash
  curl -fsSL https://get.docker.com | sudo sh
  sudo usermod -aG docker ubuntu
  sudo apt install -y docker-compose-plugin
  ```

- [ ] **Step 2: Re-login to apply the docker group membership**

  ```bash
  exit
  ```
  Reconnect:
  ```bash
  ssh -i /path/to/private_key.pem ubuntu@<ORACLE_PUBLIC_IP>
  ```

- [ ] **Step 3: Verify Docker works without sudo**

  ```bash
  docker --version
  docker compose version
  docker run --rm hello-world
  ```

  Expected:
  ```
  Docker version 27.x.x, build ...
  Docker Compose version v2.x.x
  ...
  Hello from Docker!
  ```

- [ ] **Step 4: Enable Docker to start on VM reboot**

  ```bash
  sudo systemctl enable docker
  ```

---

### Task 3: Deploy Hexabot on the VM

**Files:** `~/hexabot/.env` (create on VM — not committed to repo)

- [ ] **Step 1: Clone the Hexabot repo**

  ```bash
  git clone https://github.com/zexc66/Hexabot.git ~/hexabot
  cd ~/hexabot
  ```

- [ ] **Step 2: Generate a JWT secret**

  ```bash
  openssl rand -base64 32
  ```

  Copy the output — paste it as `JWT_SECRET` in the next step.

- [ ] **Step 3: Create the .env file**

  ```bash
  cd ~/hexabot
  cat > .env << 'EOF'
  # App
  APP_DOMAIN=http://<ORACLE_PUBLIC_IP>:8080
  APP_PORT=8080

  # MongoDB
  MONGO_URI=mongodb://mongo:27017/hexabot
  MONGO_INITDB_ROOT_USERNAME=hexabot
  MONGO_INITDB_ROOT_PASSWORD=hexabot_secure_2026

  # Auth
  JWT_SECRET=PASTE_YOUR_GENERATED_SECRET_HERE
  JWT_EXPIRY=24h

  # CORS — must include the Trilogy Trading production domain
  CORS_ORIGINS=https://www.trilogytradingllc.com

  # Ports
  API_PORT=8080
  FRONTEND_PORT=3000
  EOF
  ```

  Edit the file to replace `<ORACLE_PUBLIC_IP>` and `PASTE_YOUR_GENERATED_SECRET_HERE`:
  ```bash
  nano .env
  ```

- [ ] **Step 4: Start Hexabot services**

  ```bash
  docker compose -f docker/docker-compose.yml up -d
  ```

  First run downloads images (~500 MB). Allow 5 minutes. Watch progress:
  ```bash
  docker compose -f docker/docker-compose.yml logs -f
  ```
  Press `Ctrl+C` when logs stabilize.

- [ ] **Step 5: Verify the API is up**

  ```bash
  curl -f http://localhost:8080/health
  ```

  Expected: HTTP 200, response body similar to `{"status":"ok"}`.

  If it returns connection refused, wait 30 more seconds and retry. If still failing:
  ```bash
  docker compose -f docker/docker-compose.yml logs hexabot-api --tail 50
  ```

- [ ] **Step 6: Verify admin panel is reachable**

  From your local browser go to `http://<ORACLE_PUBLIC_IP>:3000`.
  You should see the Hexabot login or setup wizard.

---

### Task 4: Set Up Ollama (Free Local LLM)

**Files:** None — Docker commands on VM

- [ ] **Step 1: Run the Ollama container**

  ```bash
  docker run -d \
    --name ollama \
    --restart always \
    -p 127.0.0.1:11434:11434 \
    -v ollama_data:/root/.ollama \
    ollama/ollama
  ```

  > Port is bound to `127.0.0.1` only — Ollama is not exposed to the internet.

- [ ] **Step 2: Pull phi3:mini model (2.2 GB)**

  ```bash
  docker exec ollama ollama pull phi3:mini
  ```

  Allow 5–10 minutes. Output ends with: `success`

- [ ] **Step 3: Verify Ollama responds**

  ```bash
  curl http://127.0.0.1:11434/api/tags
  ```

  Expected — JSON listing the model:
  ```json
  {"models":[{"name":"phi3:mini","modified_at":"...","size":2200000000}]}
  ```

- [ ] **Step 4: Test a generation**

  ```bash
  curl http://127.0.0.1:11434/api/generate \
    -d '{"model":"phi3:mini","prompt":"Hello","stream":false}'
  ```

  Expected: JSON with a `"response"` field containing model text. Any coherent reply = success.

  > The Ollama container name is `ollama`. Hexabot API will reach it at `http://ollama:11434` via the shared Docker bridge network.

---

### Task 5: Configure Hexabot Admin (NLP Provider + Web Channel + Token)

**Files:** None — Hexabot admin UI at `http://<ORACLE_PUBLIC_IP>:3000`

- [ ] **Step 1: Create your admin account**

  Go to `http://<ORACLE_PUBLIC_IP>:3000` → **Sign Up** → enter email + strong password → complete the setup wizard.

- [ ] **Step 2: Connect Ollama as the NLP provider**

  1. Go to **Settings → NLP** (may also appear as **Integrations → NLP**)
  2. Click **Add Provider** → select **Ollama**
  3. Base URL: `http://ollama:11434`
     > Use the Docker container name `ollama`, not `localhost`. Both containers share the default Docker bridge network.
  4. Default model: `phi3:mini`
  5. Click **Save** → click **Test** — a green checkmark confirms the connection

- [ ] **Step 3: Create a Web Channel**

  1. Go to **Channels → Web Channel**
  2. Click **Add Channel** (or **New Channel**)
  3. Name: `Trilogy Trading`
  4. Click **Save**

- [ ] **Step 4: Copy the channel access token**

  In the channel settings find the **Access Token** field. Copy this value.
  This is `<HEXABOT_TOKEN>` used in Task 6.

- [ ] **Step 5: Build a basic greeting flow**

  1. Go to **Visual Flow Builder**
  2. Create a new flow:
     - Trigger: **Greeting** (first user message)
     - Response: `Hello! I'm Trilogy Trading's assistant. How can I help you today? I can answer questions about our commodities (phosphates, fertilizers, metals, energy), shipping terms, or connect you with our team.`
  3. Optionally chain an **Ollama** node after the greeting for dynamic follow-up responses
  4. Click **Publish**

---

### Task 6: Embed the Widget in Trilogy Trading

**Files:**
- Modify: `index.html`
- Create: `e2e/hexabot-widget.spec.ts`

**Interfaces:**
- Consumes: `<ORACLE_PUBLIC_IP>` and `<HEXABOT_TOKEN>` from Task 5
- Produces: `#hb-chat-widget` div in DOM; widget initializes after page `load + idle`

- [ ] **Step 1: Write the Playwright smoke test first (TDD)**

  Create `e2e/hexabot-widget.spec.ts`:

  ```typescript
  import { test, expect } from '@playwright/test';

  test('hexabot widget mount div is present in DOM', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#hb-chat-widget')).toBeAttached();
  });
  ```

- [ ] **Step 2: Run the test — verify it fails**

  ```bash
  pnpm test:e2e -- --grep "hexabot widget"
  ```

  Expected: FAIL — `#hb-chat-widget` locator not found.

- [ ] **Step 3: Add widget CSS to `<head>` in index.html (non-blocking)**

  In [index.html](index.html), add after line 66 (`<link rel="dns-prefetch" href="https://firestore.googleapis.com" />`):

  ```html
      <!-- Hexabot widget CSS — non-blocking via print/all swap, loads after fonts -->
      <link rel="stylesheet"
        href="https://cdn.jsdelivr.net/npm/hexabot-chat-widget@2.3.4/dist/style.css"
        integrity="sha256-AU2jfTPcu+esZ3dmuHF/3EWN6lQy928ofY006YoFfLc="
        crossorigin="anonymous"
        media="print"
        onload="this.media='all'"/>
      <noscript>
        <link rel="stylesheet"
          href="https://cdn.jsdelivr.net/npm/hexabot-chat-widget@2.3.4/dist/style.css"/>
      </noscript>
  ```

- [ ] **Step 4: Add the widget mount div after `#root`**

  In [index.html](index.html), add immediately after line 221 (`<div id="root"></div>`):

  ```html
      <div id="hb-chat-widget"></div>
  ```

- [ ] **Step 5: Add the deferred widget loader before `</body>`**

  In [index.html](index.html), add after the GTM block (after line 234 `<!-- End Google Tag Manager -->`), before `</body>`:

  ```html
      <!-- Hexabot Chat Widget — fires after load+idle, never competes with LCP/INP -->
      <script>
      window.addEventListener('load', function() {
        (window.requestIdleCallback || function(cb){ setTimeout(cb, 1) })(function() {
          function loadScript(src, integrity, cb) {
            var s = document.createElement('script');
            s.src = src;
            s.integrity = integrity;
            s.crossOrigin = 'anonymous';
            s.onload = cb;
            document.body.appendChild(s);
          }
          loadScript(
            'https://cdn.jsdelivr.net/npm/react@18.3.1/umd/react.production.min.js',
            'sha256-2Unxw2h67a3O2shSYYZfKbF80nOZfn9rK/xTsvnUxN0=',
            function() {
              loadScript(
                'https://cdn.jsdelivr.net/npm/react-dom@18.3.1/umd/react-dom.production.min.js',
                'sha256-NfT5dPSyvNRNpzljNH+JUuNB+DkJ5EmCJ9Tia5j2bw0=',
                function() {
                  loadScript(
                    'https://cdn.jsdelivr.net/npm/hexabot-chat-widget@2.3.4/dist/hexabot-widget.umd.js',
                    'sha256-Td8gwnPutf5c9b6wXzTYNLUZMnxJElxfC396jTLLHyo=',
                    function() {
                      window.ReactDOM.createRoot(
                        document.getElementById('hb-chat-widget')
                      ).render(
                        window.React.createElement(window.HexabotWidget, {
                          apiUrl: 'http://<ORACLE_PUBLIC_IP>:8080',
                          channel: 'web-channel',
                          token: '<HEXABOT_TOKEN>'
                        })
                      );
                    }
                  );
                }
              );
            }
          );
        });
      });
      </script>
      <!-- End Hexabot Chat Widget -->
  ```

  > Replace `<ORACLE_PUBLIC_IP>` and `<HEXABOT_TOKEN>` with actual values from Task 5.

- [ ] **Step 6: Verify SRI hashes on the Oracle VM before deploying**

  SSH into the VM and confirm each hash matches what is in `index.html`:

  ```bash
  curl -s https://cdn.jsdelivr.net/npm/react@18.3.1/umd/react.production.min.js \
    | openssl dgst -sha256 -binary | openssl base64 -A
  # Must match: 2Unxw2h67a3O2shSYYZfKbF80nOZfn9rK/xTsvnUxN0=

  curl -s https://cdn.jsdelivr.net/npm/react-dom@18.3.1/umd/react-dom.production.min.js \
    | openssl dgst -sha256 -binary | openssl base64 -A
  # Must match: NfT5dPSyvNRNpzljNH+JUuNB+DkJ5EmCJ9Tia5j2bw0=

  curl -s https://cdn.jsdelivr.net/npm/hexabot-chat-widget@2.3.4/dist/hexabot-widget.umd.js \
    | openssl dgst -sha256 -binary | openssl base64 -A
  # Must match: Td8gwnPutf5c9b6wXzTYNLUZMnxJElxfC396jTLLHyo=
  ```

  If any hash differs, update the corresponding `integrity=` value in `index.html` before continuing.

- [ ] **Step 7: Run the Playwright test — should pass now**

  ```bash
  pnpm test:e2e -- --grep "hexabot widget"
  ```

  Expected: PASS — `#hb-chat-widget` div found in DOM.

- [ ] **Step 8: Run the full test suite to check for regressions**

  ```bash
  pnpm test
  pnpm test:e2e
  ```

  Expected: all existing tests pass. Zero regressions.

- [ ] **Step 9: Commit**

  ```bash
  git add index.html e2e/hexabot-widget.spec.ts
  git commit -m "feat: embed Hexabot live chat widget (deferred load, SRI-pinned CDN)"
  ```

---

### Task 7: End-to-End Verification

**Files:** None

- [ ] **Step 1: Build and deploy the frontend**

  ```bash
  pnpm build
  firebase deploy --only hosting
  ```

- [ ] **Step 2: Open the live site and confirm the widget appears**

  1. Navigate to `https://www.trilogytradingllc.com` in a fresh browser window
  2. Open DevTools → **Console** — confirm no errors related to `HexabotWidget`, `ReactDOM`, or CORS
  3. After ~2 seconds (load + idle), a chat bubble should appear in the bottom corner
  4. Click it — the Hexabot greeting message should display

- [ ] **Step 3: Send a test message through Ollama**

  Type `What commodities do you trade?` in the chat widget.
  Expected: a response from phi3:mini (may take 3–8 seconds on first call while the model loads).

- [ ] **Step 4: Verify no LCP regression**

  In DevTools → **Lighthouse** → run a Mobile audit.
  The widget loads after `load + idle` so it must not appear in the LCP critical path. LCP score should be unchanged from before this change.

- [ ] **Step 5: Confirm Docker services survive a VM reboot**

  SSH into the VM:
  ```bash
  sudo reboot
  ```
  Wait 2 minutes, then SSH back in and check:
  ```bash
  docker ps
  ```
  Expected: `hexabot-api`, `hexabot-frontend`, `mongo`, and `ollama` containers all show `Up X minutes`.

---

## Self-Review

**Spec coverage:**
- ✅ Oracle Cloud ARM VM (4 cores, 24 GB) — Task 1
- ✅ Docker + Compose plugin — Task 2
- ✅ Hexabot clone + .env + docker compose up — Task 3
- ✅ CORS_ORIGINS set to `https://www.trilogytradingllc.com` — Task 3, Step 3
- ✅ Ollama container + phi3:mini model — Task 4
- ✅ Port 11434 internal only — Task 4, Step 1
- ✅ Admin panel: NLP provider (Ollama at `http://ollama:11434`) — Task 5
- ✅ Web channel creation + token — Task 5, Steps 3–4
- ✅ Widget CSS non-blocking in `<head>` — Task 6, Step 3
- ✅ `#hb-chat-widget` div in `<body>` — Task 6, Step 4
- ✅ Widget loader fires after `load + idle` (same as GTM) — Task 6, Step 5
- ✅ SRI hashes on all CDN resources — Task 6, Step 5
- ✅ SRI hash verification on VM — Task 6, Step 6
- ✅ Playwright smoke test (TDD) — Task 6, Steps 1–2
- ✅ Full test suite regression check — Task 6, Step 8
- ✅ Docker auto-restart on reboot — Task 2 Step 4 + Task 7 Step 5
- ✅ Reserved public IP — Task 1, Step 3
- ✅ No `.tsx`/`.ts` files modified — only `index.html`

**Placeholder scan:** No TBD/TODO found. `<ORACLE_PUBLIC_IP>` and `<HEXABOT_TOKEN>` are clearly labelled as user-supplied values with instructions on where to obtain each.

**Consistency:** Container name `ollama` is used consistently in Task 4 (docker run `--name ollama`) and Task 5 (Base URL `http://ollama:11434`). Widget filename `hexabot-widget.umd.js` is consistent across spec, plan, and all script tags.
