(async function () {
  // Lazy-load Pyodide only when we find widgets on the page
  async function ensurePyodideLoaded() {
    if (window.pyodide) return window.pyodide;

    if (!window.loadPyodide) {
      const script = document.createElement("script");
      script.src = "https://cdn.jsdelivr.net/pyodide/v0.26.0/full/pyodide.js";
      document.head.appendChild(script);
      await new Promise((res) => (script.onload = res));
    }

    window.pyodide = await loadPyodide();
    return window.pyodide;
  }

  async function initPyodideWidget($container) {
    const initialCode =
      $container.data("code") ||
      'print("Hello from Pyodide in Frappe LMS!")';

    $container.html(`
      <div class="pyodide-exercise">
        <textarea class="py-code" style="width:100%;height:160px;">${initialCode}</textarea>
        <div class="mt-2">
          <button class="btn btn-sm btn-primary py-run">Run Python</button>
          <span class="py-status text-muted" style="margin-left:8px;">Loading Python...</span>
        </div>
        <pre class="py-output mt-2" style="min-height:80px; background:#111; color:#eee; padding:8px; border-radius:4px;"></pre>
      </div>
    `);

    const pyOutput = $container.find(".py-output");
    const pyStatus = $container.find(".py-status");
    const pyRunBtn = $container.find(".py-run");
    const pyCode = $container.find(".py-code");

    pyStatus.text("Loading Python runtime…");
    pyRunBtn.prop("disabled", true);

    try {
      const pyodide = await ensurePyodideLoaded();
      pyStatus.text("Ready.");
      pyRunBtn.prop("disabled", false);

      pyRunBtn.on("click", async () => {
        const code = pyCode.val();
        pyOutput.text("Running...");
        pyStatus.text("");

        try {
          const result = await pyodide.runPythonAsync(code);
          pyOutput.text(String(result ?? ""));

          // OPTIONAL: send to backend for logging / scoring
          const exerciseName = $container.data("exercise-name");
          if (exerciseName) {
            frappe.call({
              method: "lms_pyodide.api.save_run",
              args: {
                exercise_name: exerciseName,
                code,
                result: String(result ?? ""),
              },
            });
          }
        } catch (e) {
          pyOutput.text("Error: " + e);
        }
      });
    } catch (e) {
      pyStatus.text("Failed to load Pyodide");
      pyOutput.text(e?.toString() || e);
    }
  }

  // When DOM is ready, find all pyodide widgets
  $(document).ready(() => {
    const widgets = $(".lms-pyodide-widget");
    if (!widgets.length) return;

    widgets.each((i, el) => {
      initPyodideWidget($(el));
    });
  });
})();
