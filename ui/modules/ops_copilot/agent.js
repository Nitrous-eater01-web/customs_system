// ui/modules/ops_copilot/agent.js

// Placeholder renderer for the Ops Copilot Agent view.
// This keeps the module graph consistent and unblocks the build.

export function renderOpsCopilotAgent(container) {
  if (!container) {
    console.warn(
      "[OPS_COPILOT_AGENT] No container provided to renderOpsCopilotAgent",
    );
    return;
  }

  container.innerHTML = `
    <div style="padding: 1rem;">
      <h2>Ops Copilot Agent</h2>
      <p>This is a placeholder renderer for the Ops Copilot Agent module.</p>
    </div>
  `;
}
