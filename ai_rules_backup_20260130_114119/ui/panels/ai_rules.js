// AI Rules & Brand Voice Management

const API_BASE = "http://127.0.0.1:8001/api";

// Authenticated fetch wrapper
async function apiFetch(url, options = {}) {
  const token = localStorage.getItem("auth_token");
  options.headers = options.headers || {};
  options.headers["Content-Type"] = "application/json";
  if (token) {
    options.headers["Authorization"] = `Bearer ${token}`;
  }
  return fetch(url, options);
}

// Load and display rules
async function loadRules() {
  try {
    const response = await apiFetch(`${API_BASE}/ai/rules/`);
    const rules = await response.json();

    const rulesList = document.getElementById("rules-list");
    if (rules.length === 0) {
      rulesList.innerHTML = "<p>No rules found. Create your first rule!</p>";
      return;
    }

    rulesList.innerHTML = rules
      .map(
        (rule) => `
            <div class="rule-item" style="background: #333; padding: 10px; margin: 5px 0; border-radius: 4px;">
                <h4>${rule.name} (${rule.category})</h4>
                <p><strong>Enabled:</strong> ${rule.enabled ? "Yes" : "No"}</p>
                <p><strong>Condition:</strong> ${JSON.stringify(rule.condition || {})}</p>
                <p><strong>Action:</strong> ${JSON.stringify(rule.action)}</p>
                <button onclick="editRule(${rule.id})">Edit</button>
                <button onclick="deleteRule(${rule.id})" style="background: #844;">Delete</button>
            </div>
        `,
      )
      .join("");
  } catch (error) {
    console.error("Error loading rules:", error);
    document.getElementById("rules-list").innerHTML =
      "<p>Error loading rules</p>";
  }
}

// Load brand voice
async function loadBrandVoice() {
  try {
    const response = await apiFetch(`${API_BASE}/ai/brand-voice/`);
    const brandVoice = await response.json();

    if (brandVoice) {
      document.getElementById("brand-voice-id").value = brandVoice.id || "";
      document.getElementById("brand-voice-tone").value = brandVoice.tone || "";
      document.getElementById("brand-voice-vocabulary").value = JSON.stringify(
        brandVoice.vocabulary || {},
        null,
        2,
      );
      document.getElementById("brand-voice-style").value = JSON.stringify(
        brandVoice.style || {},
        null,
        2,
      );
      document.getElementById("brand-voice-persona").value = JSON.stringify(
        brandVoice.persona || {},
        null,
        2,
      );
      document.getElementById("brand-voice-enabled").checked =
        brandVoice.enabled;
    }
  } catch (error) {
    console.error("Error loading brand voice:", error);
  }
}

// Show rule editor
function showRuleEditor(ruleId = null) {
  document.getElementById("rule-editor-title").textContent = ruleId
    ? "Edit Rule"
    : "Create Rule";
  document.getElementById("rule-form").style.display = "block";

  if (!ruleId) {
    // Clear form for new rule
    document.getElementById("rule-id").value = "";
    document.getElementById("rule-name").value = "";
    document.getElementById("rule-category").value = "tone";
    document.getElementById("rule-condition").value = "";
    document.getElementById("rule-action").value = "";
    document.getElementById("rule-enabled").checked = true;
  }
}

// Hide rule editor
function hideRuleEditor() {
  document.getElementById("rule-form").style.display = "none";
}

// Edit existing rule
async function editRule(ruleId) {
  try {
    const response = await apiFetch(`${API_BASE}/ai/rules/${ruleId}`);
    const rule = await response.json();

    document.getElementById("rule-id").value = rule.id;
    document.getElementById("rule-name").value = rule.name;
    document.getElementById("rule-category").value = rule.category;
    document.getElementById("rule-condition").value = JSON.stringify(
      rule.condition || {},
      null,
      2,
    );
    document.getElementById("rule-action").value = JSON.stringify(
      rule.action,
      null,
      2,
    );
    document.getElementById("rule-enabled").checked = rule.enabled;

    showRuleEditor(ruleId);
  } catch (error) {
    console.error("Error loading rule for editing:", error);
    alert("Error loading rule");
  }
}

// Save rule
async function saveRule(event) {
  event.preventDefault();

  const ruleId = document.getElementById("rule-id").value;
  const ruleData = {
    name: document.getElementById("rule-name").value,
    category: document.getElementById("rule-category").value,
    condition: JSON.parse(
      document.getElementById("rule-condition").value || "{}",
    ),
    action: JSON.parse(document.getElementById("rule-action").value),
    enabled: document.getElementById("rule-enabled").checked,
  };

  try {
    const url = ruleId
      ? `${API_BASE}/ai/rules/${ruleId}`
      : `${API_BASE}/ai/rules/`;
    const method = ruleId ? "PUT" : "POST";

    const response = await apiFetch(url, {
      method: method,
      body: JSON.stringify(ruleData),
    });

    if (response.ok) {
      hideRuleEditor();
      loadRules();
      alert("Rule saved successfully!");
    } else {
      const error = await response.text();
      alert(`Error saving rule: ${error}`);
    }
  } catch (error) {
    console.error("Error saving rule:", error);
    alert("Error saving rule");
  }
}

// Delete rule
async function deleteRule(ruleId) {
  if (!confirm("Are you sure you want to delete this rule?")) {
    return;
  }

  try {
    const response = await apiFetch(`${API_BASE}/ai/rules/${ruleId}`, {
      method: "DELETE",
    });

    if (response.ok) {
      loadRules();
      alert("Rule deleted successfully!");
    } else {
      alert("Error deleting rule");
    }
  } catch (error) {
    console.error("Error deleting rule:", error);
    alert("Error deleting rule");
  }
}

// Save brand voice
async function saveBrandVoice(event) {
  event.preventDefault();

  const brandVoiceId = document.getElementById("brand-voice-id").value;
  const brandVoiceData = {
    tone: document.getElementById("brand-voice-tone").value,
    vocabulary: JSON.parse(
      document.getElementById("brand-voice-vocabulary").value || "{}",
    ),
    style: JSON.parse(
      document.getElementById("brand-voice-style").value || "{}",
    ),
    persona: JSON.parse(
      document.getElementById("brand-voice-persona").value || "{}",
    ),
    enabled: document.getElementById("brand-voice-enabled").checked,
  };

  try {
    const url = brandVoiceId
      ? `${API_BASE}/ai/brand-voice/${brandVoiceId}`
      : `${API_BASE}/ai/brand-voice/`;
    const method = brandVoiceId ? "PUT" : "POST";

    const response = await apiFetch(url, {
      method: method,
      body: JSON.stringify(brandVoiceData),
    });

    if (response.ok) {
      loadBrandVoice();
      alert("Brand voice saved successfully!");
    } else {
      const error = await response.text();
      alert(`Error saving brand voice: ${error}`);
    }
  } catch (error) {
    console.error("Error saving brand voice:", error);
    alert("Error saving brand voice");
  }
}

// Preview output
async function previewOutput() {
  const inputText = document.getElementById("preview-input").value;
  if (!inputText.trim()) {
    alert("Please enter some text to preview");
    return;
  }

  try {
    const response = await apiFetch(`${API_BASE}/ai/rules/process`, {
      method: "POST",
      body: JSON.stringify({ text: inputText }),
    });

    if (response.ok) {
      const result = await response.json();
      document.getElementById("preview-output").textContent =
        result.processed_text;
      document.getElementById("preview-stats").textContent =
        `Rules applied: ${result.rules_applied}`;
    } else {
      document.getElementById("preview-output").textContent =
        "Error processing text";
      document.getElementById("preview-stats").textContent = "";
    }
  } catch (error) {
    console.error("Error previewing output:", error);
    document.getElementById("preview-output").textContent =
      "Error generating preview";
    document.getElementById("preview-stats").textContent = "";
  }
}

// Initialize when DOM is loaded
document.addEventListener("DOMContentLoaded", function () {
  // Load initial data
  loadRules();
  loadBrandVoice();

  // Set up form handlers
  document.getElementById("rule-form").addEventListener("submit", saveRule);
  document
    .getElementById("brand-voice-form")
    .addEventListener("submit", saveBrandVoice);
});
