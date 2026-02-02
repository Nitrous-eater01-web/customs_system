// ui/modules/ops_copilot/specific.js

// Placeholder renderer for the Ops Copilot domain.
// This keeps the module graph consistent and unblocks the build.

export function renderOpsCopilotSpecific(container) {
  if (!container) {
    console.warn(
      "[OPS_COPILOT] No container provided to renderOpsCopilotSpecific",
    );
    return;
  }

  container.innerHTML = `
    <div style="padding: 1rem;">
      <h2>Ops Copilot</h2>
      <p>This is a placeholder renderer for the Ops Copilot domain.</p>
    </div>
  `;
}
