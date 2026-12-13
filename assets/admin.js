/**
 * Hidden /admin route:
 * - Sign in via Firebase Auth (email/password) + push directly to Firestore document portfolio/main
 * - OR unlock Local Studio Mode to test drafts in browser localStorage and export clean data/projects.json
 */

let adminData = null;
let firebaseSession = null; // { idToken, email, apiKey, projectId }

async function loadInitialAdminData() {
  try {
    const draft = window.localStorage.getItem("hiten_portfolio_draft");
    if (draft) return JSON.parse(draft);
  } catch { /* ignore */ }

  try {
    const res = await fetch("../data/projects.json?v=11.0", { cache: "no-store" });
    if (res.ok) return await res.json();
  } catch { /* fallback */ }

  return JSON.parse(JSON.stringify(window.FALLBACK_PORTFOLIO_DATA));
}

function esc(s) {
  return String(s || "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
}

function getSavedFbConfig() {
  try {
    const raw = window.localStorage.getItem("hiten_firebase_config");
    return raw ? JSON.parse(raw) : (adminData?.profile?.firebaseConfig || null);
  } catch {
    return null;
  }
}

async function bootAdmin() {
  adminData = await loadInitialAdminData();
  renderAuthGate();
}

function renderAuthGate() {
  const root = document.getElementById("adminRoot");
  const fb = getSavedFbConfig() || { apiKey: "", projectId: "" };

  root.innerHTML = `
    <header class="site-header">
      <div class="wrap">
        <a href="../" class="brand-mark">HITEN // ADMIN</a>
        <div class="header-cta-group">
          <a href="../" class="btn btn-ghost btn-sm">Back to Portfolio</a>
        </div>
      </div>
    </header>
    <main class="admin-shell">
      <div class="wrap" style="max-width: 720px;">
        <div class="admin-panel">
          <h2>Firebase Auth Gate (or Local JSON Studio)</h2>
          <p style="margin-bottom: 20px;">
            Sign in with your Firebase Auth email &amp; password to sync live to Firestore, or use Local Draft Mode to update status/projects and export data/projects.json.
          </p>
          <div class="admin-form-grid">
            <label class="field-group">
              <span class="field-label">Firebase Web API Key (optional)</span>
              <input type="text" id="fbApiKey" class="studio-input" value="${esc(fb.apiKey || "")}" placeholder="AIzaSy..." />
            </label>
            <label class="field-group">
              <span class="field-label">Firebase Project ID (optional)</span>
              <input type="text" id="fbProjectId" class="studio-input" value="${esc(fb.projectId || "")}" placeholder="my-portfolio-id" />
            </label>
            <label class="field-group">
              <span class="field-label">Admin Email</span>
              <input type="email" id="fbEmail" class="studio-input" placeholder="you@example.com" />
            </label>
            <label class="field-group">
              <span class="field-label">Password</span>
              <input type="password" id="fbPass" class="studio-input" placeholder="Password" />
            </label>
          </div>
          <div id="authMsg" class="repo-meta-line" style="margin-bottom: 16px;"></div>
          <div class="footer-actions">
            <button type="button" class="btn btn-primary btn-sm" id="fbSignInBtn">Sign In with Firebase Auth</button>
            <button type="button" class="btn btn-ghost btn-sm" id="localUnlockBtn">Open Local JSON Workbench</button>
          </div>
        </div>
      </div>
    </main>
  `;

  document.getElementById("fbSignInBtn").addEventListener("click", async () => {
    const apiKey = document.getElementById("fbApiKey").value.trim();
    const projectId = document.getElementById("fbProjectId").value.trim();
    const email = document.getElementById("fbEmail").value.trim();
    const password = document.getElementById("fbPass").value;
    const msg = document.getElementById("authMsg");

    if (!apiKey || !projectId || !email || !password) {
      msg.textContent = "Enter Firebase API Key, Project ID, Email, and Password to authenticate.";
      return;
    }

    msg.textContent = "Authenticating with Firebase Auth...";
    try {
      const res = await fetch(
        `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${encodeURIComponent(apiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password, returnSecureToken: true })
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error?.message || "Auth failed");

      firebaseSession = { idToken: data.idToken, email: data.email, apiKey, projectId };
      window.localStorage.setItem("hiten_firebase_config", JSON.stringify({ apiKey, projectId }));
      adminData.profile.firebaseConfig = { apiKey, projectId };
      renderWorkbench();
    } catch (err) {
      msg.textContent = `Firebase Auth error: ${err.message}`;
    }
  });

  document.getElementById("localUnlockBtn").addEventListener("click", () => {
    renderWorkbench();
  });
}

function renderWorkbench() {
  const root = document.getElementById("adminRoot");
  const p = adminData.profile;

  root.innerHTML = `
    <header class="site-header">
      <div class="wrap">
        <a href="../" class="brand-mark">HITEN // ADMIN (${firebaseSession ? "FIREBASE LIVE" : "LOCAL DRAFT"})</a>
        <div class="header-cta-group">
          <a href="../" class="btn btn-ghost btn-sm">Preview Portfolio</a>
        </div>
      </div>
    </header>
    <main class="admin-shell">
      <div class="wrap">
        <div class="admin-panel">
          <h2>Hero Status &amp; Profile Links</h2>
          <div class="admin-form-grid">
            <label class="field-group">
              <span class="field-label">Status Badge (Building...)</span>
              <input type="text" id="profStatus" class="studio-input" value="${esc(p.statusProject)}" />
            </label>
            <label class="field-group">
              <span class="field-label">Location</span>
              <input type="text" id="profLoc" class="studio-input" value="${esc(p.location)}" />
            </label>
            <label class="field-group">
              <span class="field-label">GitHub Username (for REST API Feed)</span>
              <input type="text" id="profGhUser" class="studio-input" value="${esc(p.githubUsername)}" />
            </label>
            <label class="field-group">
              <span class="field-label">GitHub Profile URL</span>
              <input type="url" id="profGhUrl" class="studio-input" value="${esc(p.githubUrl)}" />
            </label>
            <label class="field-group">
              <span class="field-label">YouTube URL (Hituchamps)</span>
              <input type="url" id="profYtUrl" class="studio-input" value="${esc(p.youtubeUrl)}" />
            </label>
            <label class="field-group">
              <span class="field-label">Contact Email</span>
              <input type="email" id="profEmail" class="studio-input" value="${esc(p.email)}" />
            </label>
          </div>
          <div class="footer-actions">
            <button type="button" class="btn btn-primary btn-sm" id="saveAllBtn">${firebaseSession ? "Publish to Firestore + Local" : "Save Browser Preview"}</button>
            <button type="button" class="btn btn-ghost btn-sm" id="downloadJsonBtn">Download data/projects.json</button>
            <button type="button" class="btn btn-ghost btn-sm" id="clearDraftBtn">Reset to Committed JSON</button>
          </div>
          <div id="saveNotice" class="repo-meta-line" style="margin-top: 12px;"></div>
        </div>

        <div class="admin-panel">
          <h2>Add New Build / Game</h2>
          <div class="admin-form-grid">
            <label class="field-group">
              <span class="field-label">ID (slug)</span>
              <input type="text" id="newId" class="studio-input" placeholder="godot-3d-build" />
            </label>
            <label class="field-group">
              <span class="field-label">Title</span>
              <input type="text" id="newTitle" class="studio-input" placeholder="New Godot / Python Build" />
            </label>
            <label class="field-group">
              <span class="field-label">Category</span>
              <select id="newCat" class="studio-input">
                <option value="Games">Games</option>
                <option value="Apps & AI">Apps &amp; AI</option>
                <option value="Security">Security</option>
                <option value="Story & 3D">Story &amp; 3D</option>
              </select>
            </label>
            <label class="field-group">
              <span class="field-label">Preview GIF / Image Path</span>
              <input type="text" id="newImg" class="studio-input" placeholder="assets/images/projects/..." />
            </label>
            <label class="field-group">
              <span class="field-label">Stack (comma-separated)</span>
              <input type="text" id="newStack" class="studio-input" placeholder="Godot 4, GDScript, Blender" />
            </label>
            <label class="field-group">
              <span class="field-label">Play / Live URL</span>
              <input type="text" id="newPlay" class="studio-input" placeholder="https://..." />
            </label>
            <label class="field-group">
              <span class="field-label">GitHub Repo URL</span>
              <input type="text" id="newRepo" class="studio-input" placeholder="https://github.com/..." />
            </label>
            <label class="field-group">
              <span class="field-label">Role</span>
              <input type="text" id="newRole" class="studio-input" placeholder="Solo Game Dev &amp; 3D Modeler" />
            </label>
            <label class="field-group full-span">
              <span class="field-label">One-line Hook</span>
              <input type="text" id="newHook" class="studio-input" placeholder="One-line mechanic pitch" />
            </label>
            <label class="field-group full-span">
              <span class="field-label">Hardest Bug / Design Fix (devNote)</span>
              <textarea id="newDevNote" class="studio-input" placeholder="Specific technical problem solved..."></textarea>
            </label>
          </div>
          <button type="button" class="btn btn-primary btn-sm" id="addProjBtn">Add Project to List</button>
        </div>

        <div class="admin-panel">
          <h2>Current Projects (${adminData.projects.length})</h2>
          <div id="adminList">
            ${adminData.projects
              .map(
                (item, idx) => `
              <div class="admin-row-item">
                <div>
                  <div class="ledger-primary">${esc(item.title)}</div>
                  <div class="ledger-meta">${esc(item.category)} · ${esc((item.stack || []).join(", "))}</div>
                </div>
                <button type="button" class="btn btn-ghost btn-sm remove-proj-btn" data-idx="${idx}">Remove</button>
              </div>
            `
              )
              .join("")}
          </div>
        </div>
      </div>
    </main>
  `;

  document.getElementById("saveAllBtn").addEventListener("click", async () => {
    adminData.profile.statusProject = document.getElementById("profStatus").value.trim();
    adminData.profile.location = document.getElementById("profLoc").value.trim();
    adminData.profile.githubUsername = document.getElementById("profGhUser").value.trim();
    adminData.profile.githubUrl = document.getElementById("profGhUrl").value.trim();
    adminData.profile.youtubeUrl = document.getElementById("profYtUrl").value.trim();
    adminData.profile.email = document.getElementById("profEmail").value.trim();

    window.localStorage.setItem("hiten_portfolio_draft", JSON.stringify(adminData));
    const notice = document.getElementById("saveNotice");

    if (firebaseSession) {
      notice.textContent = "Publishing to Firestore...";
      try {
        const docUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
          firebaseSession.projectId
        )}/databases/(default)/documents/portfolio/main`;
        const res = await fetch(docUrl, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${firebaseSession.idToken}`
          },
          body: JSON.stringify({
            fields: {
              payloadJson: { stringValue: JSON.stringify(adminData) },
              updatedAt: { stringValue: new Date().toISOString() }
            }
          })
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        notice.textContent = "Published live to Firestore & saved local browser preview.";
      } catch (err) {
        notice.textContent = `Saved locally, Firestore publish error: ${err.message}`;
      }
    } else {
      notice.textContent = "Saved preview in browser localStorage! Click Preview Portfolio or Download projects.json.";
    }
  });

  document.getElementById("downloadJsonBtn").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(adminData, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "projects.json";
    a.click();
    URL.revokeObjectURL(url);
  });

  document.getElementById("clearDraftBtn").addEventListener("click", async () => {
    window.localStorage.removeItem("hiten_portfolio_draft");
    adminData = await loadInitialAdminData();
    renderWorkbench();
  });

  document.getElementById("addProjBtn").addEventListener("click", () => {
    const id = document.getElementById("newId").value.trim() || `build-${Date.now()}`;
    const title = document.getElementById("newTitle").value.trim();
    if (!title) return;
    adminData.projects.unshift({
      id,
      title,
      category: document.getElementById("newCat").value,
      previewGif: document.getElementById("newImg").value.trim() || "assets/images/projects/godot-platformer/cover.jpg",
      stack: document
        .getElementById("newStack")
        .value.split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      playUrl: document.getElementById("newPlay").value.trim(),
      repoUrl: document.getElementById("newRepo").value.trim(),
      hook: document.getElementById("newHook").value.trim() || "New build entry.",
      devNote: document.getElementById("newDevNote").value.trim() || "Document technical challenge here.",
      whatItIs: document.getElementById("newHook").value.trim() || "New build entry.",
      role: document.getElementById("newRole").value.trim() || "Creator"
    });
    renderWorkbench();
  });

  document.querySelectorAll(".remove-proj-btn").forEach((b) => {
    b.addEventListener("click", () => {
      adminData.projects.splice(Number(b.dataset.idx), 1);
      renderWorkbench();
    });
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootAdmin);
} else {
  bootAdmin();
}
