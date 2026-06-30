/* ==========================================================================
   AI Handwritten Digit Recognition – Main Application Script
   ========================================================================== */

(() => {
  "use strict";

  /* ------------------------------------------------------------------
     PARTICLE BACKGROUND
     ------------------------------------------------------------------ */
  const bgCanvas = document.getElementById("bg-canvas");
  const bgCtx = bgCanvas.getContext("2d");
  let particles = [];
  const PARTICLE_COUNT = 60;

  function resizeBgCanvas() {
    bgCanvas.width = window.innerWidth;
    bgCanvas.height = window.innerHeight;
  }

  class Particle {
    constructor() {
      this.reset();
    }
    reset() {
      this.x = Math.random() * bgCanvas.width;
      this.y = Math.random() * bgCanvas.height;
      this.size = Math.random() * 2 + 0.5;
      this.speedX = (Math.random() - 0.5) * 0.4;
      this.speedY = (Math.random() - 0.5) * 0.4;
      this.opacity = Math.random() * 0.4 + 0.1;
    }
    update() {
      this.x += this.speedX;
      this.y += this.speedY;
      if (this.x < 0 || this.x > bgCanvas.width) this.speedX *= -1;
      if (this.y < 0 || this.y > bgCanvas.height) this.speedY *= -1;
    }
    draw() {
      bgCtx.beginPath();
      bgCtx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      bgCtx.fillStyle = `rgba(37, 99, 235, ${this.opacity})`;
      bgCtx.fill();
    }
  }

  function initParticles() {
    resizeBgCanvas();
    particles = [];
    for (let i = 0; i < PARTICLE_COUNT; i++) particles.push(new Particle());
  }

  function drawConnections() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 150) {
          bgCtx.beginPath();
          bgCtx.strokeStyle = `rgba(37, 99, 235, ${0.06 * (1 - dist / 150)})`;
          bgCtx.lineWidth = 0.5;
          bgCtx.moveTo(particles[i].x, particles[i].y);
          bgCtx.lineTo(particles[j].x, particles[j].y);
          bgCtx.stroke();
        }
      }
    }
  }

  function animateParticles() {
    bgCtx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);
    particles.forEach((p) => { p.update(); p.draw(); });
    drawConnections();
    requestAnimationFrame(animateParticles);
  }

  window.addEventListener("resize", resizeBgCanvas);
  initParticles();
  animateParticles();

  /* ------------------------------------------------------------------
     NAVBAR
     ------------------------------------------------------------------ */
  const navbar = document.querySelector(".navbar");
  const mobileToggle = document.querySelector(".mobile-toggle");
  const navLinks = document.querySelector(".nav-links");

  window.addEventListener("scroll", () => {
    navbar.classList.toggle("scrolled", window.scrollY > 40);
  });

  if (mobileToggle) {
    mobileToggle.addEventListener("click", () => {
      navLinks.classList.toggle("open");
    });
  }

  // Close mobile nav on link click
  document.querySelectorAll(".nav-links a").forEach((a) =>
    a.addEventListener("click", () => navLinks.classList.remove("open"))
  );

  /* ------------------------------------------------------------------
     SCROLL ANIMATIONS
     ------------------------------------------------------------------ */
  const observer = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (e.isIntersecting) e.target.classList.add("visible");
      }),
    { threshold: 0.1 }
  );
  document.querySelectorAll(".fade-in").forEach((el) => observer.observe(el));

  /* ------------------------------------------------------------------
     DEMO TABS (Draw / Upload)
     ------------------------------------------------------------------ */
  document.querySelectorAll(".demo-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".demo-tab").forEach((t) => t.classList.remove("active"));
      document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));
      tab.classList.add("active");
      document.getElementById(tab.dataset.tab).classList.add("active");
    });
  });

  /* ------------------------------------------------------------------
     DRAWING CANVAS
     ------------------------------------------------------------------ */
  const canvas = document.getElementById("draw-canvas");
  const ctx = canvas.getContext("2d");
  let drawing = false;
  let canvasHistory = [];

  function initCanvas() {
    const rect = canvas.parentElement.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = rect.height;
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = Math.max(16, canvas.width / 18);
    canvasHistory = [];
    saveCanvasState();
  }

  function saveCanvasState() {
    canvasHistory.push(canvas.toDataURL());
    if (canvasHistory.length > 30) canvasHistory.shift();
  }

  function getPos(e) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    if (e.touches) {
      return {
        x: (e.touches[0].clientX - rect.left) * scaleX,
        y: (e.touches[0].clientY - rect.top) * scaleY,
      };
    }
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  }

  canvas.addEventListener("mousedown", (e) => { drawing = true; ctx.beginPath(); const p = getPos(e); ctx.moveTo(p.x, p.y); });
  canvas.addEventListener("mousemove", (e) => { if (!drawing) return; const p = getPos(e); ctx.lineTo(p.x, p.y); ctx.stroke(); });
  canvas.addEventListener("mouseup", () => { drawing = false; saveCanvasState(); });
  canvas.addEventListener("mouseleave", () => { drawing = false; saveCanvasState(); });

  canvas.addEventListener("touchstart", (e) => { e.preventDefault(); drawing = true; ctx.beginPath(); const p = getPos(e); ctx.moveTo(p.x, p.y); }, { passive: false });
  canvas.addEventListener("touchmove", (e) => { e.preventDefault(); if (!drawing) return; const p = getPos(e); ctx.lineTo(p.x, p.y); ctx.stroke(); }, { passive: false });
  canvas.addEventListener("touchend", (e) => { e.preventDefault(); drawing = false; saveCanvasState(); }, { passive: false });

  // Canvas buttons
  document.getElementById("btn-clear").addEventListener("click", () => {
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    canvasHistory = [];
    saveCanvasState();
    hidePrediction();
  });

  document.getElementById("btn-undo").addEventListener("click", () => {
    if (canvasHistory.length <= 1) return;
    canvasHistory.pop(); // remove current
    const prev = canvasHistory[canvasHistory.length - 1];
    const img = new Image();
    img.onload = () => { ctx.clearRect(0, 0, canvas.width, canvas.height); ctx.drawImage(img, 0, 0); };
    img.src = prev;
  });

  document.getElementById("btn-predict-canvas").addEventListener("click", predictCanvas);

  async function predictCanvas() {
    const dataURL = canvas.toDataURL("image/png");
    showProcessing();
    try {
      const resp = await fetch("/predict/canvas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: dataURL }),
      });
      const data = await resp.json();
      if (data.error) { alert(data.error); hideProcessing(); return; }
      showPrediction(data);
      addHistory(data);
    } catch (err) {
      alert("Prediction failed: " + err.message);
    }
    hideProcessing();
  }

  /* ------------------------------------------------------------------
     IMAGE UPLOAD
     ------------------------------------------------------------------ */
  const uploadZone = document.getElementById("upload-zone");
  const uploadInput = document.getElementById("upload-input");
  const uploadPreview = document.getElementById("upload-preview");
  const originalImg = document.getElementById("original-img");
  const processedImg = document.getElementById("processed-img");

  uploadZone.addEventListener("click", () => uploadInput.click());
  uploadZone.addEventListener("dragover", (e) => { e.preventDefault(); uploadZone.classList.add("dragover"); });
  uploadZone.addEventListener("dragleave", () => uploadZone.classList.remove("dragover"));
  uploadZone.addEventListener("drop", (e) => {
    e.preventDefault();
    uploadZone.classList.remove("dragover");
    if (e.dataTransfer.files.length) handleUploadFile(e.dataTransfer.files[0]);
  });
  uploadInput.addEventListener("change", (e) => {
    if (e.target.files.length) handleUploadFile(e.target.files[0]);
  });

  document.getElementById("btn-predict-upload").addEventListener("click", predictUpload);

  let uploadedFile = null;

  function handleUploadFile(file) {
    const allowed = ["image/png", "image/jpeg", "image/jpg"];
    if (!allowed.includes(file.type)) { alert("Please upload PNG or JPG."); return; }
    uploadedFile = file;
    const reader = new FileReader();
    reader.onload = (e) => {
      originalImg.src = e.target.result;
      uploadPreview.classList.add("show");
      processedImg.src = "";
    };
    reader.readAsDataURL(file);
  }

  async function predictUpload() {
    if (!uploadedFile) { alert("Please select an image first."); return; }
    showProcessing();
    const formData = new FormData();
    formData.append("file", uploadedFile);
    try {
      const resp = await fetch("/predict/upload", { method: "POST", body: formData });
      const data = await resp.json();
      if (data.error) { alert(data.error); hideProcessing(); return; }
      if (data.processed_image) processedImg.src = data.processed_image;
      showPrediction(data);
      addHistory(data);
    } catch (err) {
      alert("Upload prediction failed: " + err.message);
    }
    hideProcessing();
  }

  /* ------------------------------------------------------------------
     PREDICTION DISPLAY
     ------------------------------------------------------------------ */
  const resultSection = document.getElementById("prediction-result");
  const digitEl = document.getElementById("predicted-digit");
  const confValueEl = document.getElementById("confidence-value");
  const gaugeEl = document.getElementById("confidence-gauge");
  const gaugeValEl = document.getElementById("gauge-value");
  const top3Container = document.getElementById("top3-predictions");
  let probChart = null;

  function showPrediction(data) {
    resultSection.classList.add("show");

    // Digit & confidence
    digitEl.textContent = data.prediction;
    confValueEl.textContent = data.confidence + "%";

    // Gauge
    const pct = data.confidence;
    const color = pct > 80 ? "#22C55E" : pct > 50 ? "#f59e0b" : "#ef4444";
    gaugeEl.style.background = `conic-gradient(${color} ${pct * 3.6}deg, rgba(255,255,255,0.06) 0deg)`;
    gaugeValEl.textContent = Math.round(pct) + "%";
    gaugeValEl.style.color = color;

    // Top 3
    top3Container.innerHTML = "";
    data.top3.forEach((item) => {
      const conf = (item.confidence * 100).toFixed(1);
      top3Container.innerHTML += `
        <div class="top-pred-item">
          <div class="top-pred-digit">${item.digit}</div>
          <div class="top-pred-bar"><div class="top-pred-bar-fill" style="width:${conf}%"></div></div>
          <div class="top-pred-value">${conf}%</div>
        </div>`;
    });

    // Probability chart
    renderProbabilityChart(data.probabilities);
  }

  function hidePrediction() {
    resultSection.classList.remove("show");
  }

  function renderProbabilityChart(probs) {
    const chartCanvas = document.getElementById("prob-chart");
    if (probChart) probChart.destroy();

    const colors = probs.map((_, i) => {
      const maxIdx = probs.indexOf(Math.max(...probs));
      return i === maxIdx
        ? "rgba(37, 99, 235, 0.9)"
        : "rgba(255, 255, 255, 0.15)";
    });

    probChart = new Chart(chartCanvas, {
      type: "bar",
      data: {
        labels: ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"],
        datasets: [{
          label: "Probability (%)",
          data: probs,
          backgroundColor: colors,
          borderRadius: 6,
          borderSkipped: false,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: "#94a3b8", font: { family: "Inter", weight: 600 } },
          },
          y: {
            grid: { color: "rgba(255,255,255,0.04)" },
            ticks: { color: "#64748b", callback: (v) => v + "%" },
            max: 100,
          },
        },
      },
    });
  }

  /* ------------------------------------------------------------------
     PROCESSING OVERLAY
     ------------------------------------------------------------------ */
  const overlay = document.getElementById("processing-overlay");
  function showProcessing() { overlay.classList.add("show"); }
  function hideProcessing() { overlay.classList.remove("show"); }

  /* ------------------------------------------------------------------
     PREDICTION HISTORY
     ------------------------------------------------------------------ */
  const historyList = document.getElementById("history-list");
  const predictionHistory = [];

  function addHistory(data) {
    const now = new Date();
    const time = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    predictionHistory.unshift({ digit: data.prediction, confidence: data.confidence, time });
    if (predictionHistory.length > 20) predictionHistory.pop();
    renderHistory();
  }

  function renderHistory() {
    if (predictionHistory.length === 0) {
      historyList.innerHTML = '<p style="color:var(--text-muted);font-size:0.85rem;text-align:center;padding:20px;">No predictions yet</p>';
      return;
    }
    historyList.innerHTML = predictionHistory
      .map(
        (h) => `
        <div class="history-item">
          <span class="history-digit">${h.digit}</span>
          <span class="history-conf">${h.confidence}%</span>
          <span class="history-time">${h.time}</span>
        </div>`
      )
      .join("");
  }
  renderHistory();

  /* ------------------------------------------------------------------
     DASHBOARD CHARTS
     ------------------------------------------------------------------ */
  let accuracyChart = null;
  let lossChart = null;
  let distributionChart = null;

  async function loadDashboard() {
    try {
      const resp = await fetch("/model/info");
      const data = await resp.json();

      // Stat cards
      const train = data.training || {};
      document.getElementById("stat-predictions").textContent = (data.prediction_stats?.total ?? 0).toString();
      document.getElementById("stat-accuracy").textContent = train.test_accuracy ? (train.test_accuracy * 100).toFixed(1) + "%" : "—";
      document.getElementById("stat-dataset").textContent = train.training_samples ? train.training_samples.toLocaleString() : "60,000";
      document.getElementById("stat-epochs").textContent = train.epochs ?? "10";

      // Accuracy chart
      if (train.accuracy) renderAccuracyChart(train);
      // Loss chart
      if (train.loss) renderLossChart(train);
      // Distribution chart
      if (data.prediction_stats?.distribution) renderDistributionChart(data.prediction_stats.distribution);
      // Confusion matrix
      if (data.confusion_matrix?.matrix) renderConfusionMatrix(data.confusion_matrix);
    } catch (err) {
      console.warn("Dashboard load failed:", err);
    }
  }

  function chartDefaults() {
    return {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          labels: { color: "#94a3b8", font: { family: "Inter", size: 11 }, boxWidth: 12, padding: 16 },
        },
      },
      scales: {
        x: {
          grid: { color: "rgba(255,255,255,0.04)" },
          ticks: { color: "#64748b", font: { family: "Inter" } },
        },
        y: {
          grid: { color: "rgba(255,255,255,0.04)" },
          ticks: { color: "#64748b", font: { family: "Inter" } },
        },
      },
    };
  }

  function renderAccuracyChart(train) {
    const c = document.getElementById("accuracy-chart");
    if (!c) return;
    if (accuracyChart) accuracyChart.destroy();
    const labels = train.accuracy.map((_, i) => "Epoch " + (i + 1));
    accuracyChart = new Chart(c, {
      type: "line",
      data: {
        labels,
        datasets: [
          { label: "Training Accuracy", data: train.accuracy.map((v) => (v * 100).toFixed(2)), borderColor: "#2563EB", backgroundColor: "rgba(37,99,235,0.1)", tension: 0.4, fill: true, pointRadius: 4, pointBackgroundColor: "#2563EB" },
          { label: "Validation Accuracy", data: train.val_accuracy.map((v) => (v * 100).toFixed(2)), borderColor: "#8B5CF6", backgroundColor: "rgba(139,92,246,0.1)", tension: 0.4, fill: true, pointRadius: 4, pointBackgroundColor: "#8B5CF6" },
        ],
      },
      options: { ...chartDefaults(), scales: { ...chartDefaults().scales, y: { ...chartDefaults().scales.y, ticks: { ...chartDefaults().scales.y.ticks, callback: (v) => v + "%" } } } },
    });
  }

  function renderLossChart(train) {
    const c = document.getElementById("loss-chart");
    if (!c) return;
    if (lossChart) lossChart.destroy();
    const labels = train.loss.map((_, i) => "Epoch " + (i + 1));
    lossChart = new Chart(c, {
      type: "line",
      data: {
        labels,
        datasets: [
          { label: "Training Loss", data: train.loss, borderColor: "#06B6D4", backgroundColor: "rgba(6,182,212,0.1)", tension: 0.4, fill: true, pointRadius: 4, pointBackgroundColor: "#06B6D4" },
          { label: "Validation Loss", data: train.val_loss, borderColor: "#f59e0b", backgroundColor: "rgba(245,158,11,0.1)", tension: 0.4, fill: true, pointRadius: 4, pointBackgroundColor: "#f59e0b" },
        ],
      },
      options: chartDefaults(),
    });
  }

  function renderDistributionChart(dist) {
    const c = document.getElementById("distribution-chart");
    if (!c) return;
    if (distributionChart) distributionChart.destroy();
    const total = dist.reduce((a, b) => a + b, 0);
    if (total === 0) return;
    distributionChart = new Chart(c, {
      type: "doughnut",
      data: {
        labels: dist.map((_, i) => "Digit " + i),
        datasets: [{
          data: dist,
          backgroundColor: [
            "#2563EB", "#06B6D4", "#8B5CF6", "#22C55E", "#f59e0b",
            "#ef4444", "#ec4899", "#14b8a6", "#f97316", "#6366f1",
          ],
          borderWidth: 0,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: "right",
            labels: { color: "#94a3b8", font: { family: "Inter", size: 11 }, boxWidth: 12, padding: 10 },
          },
        },
      },
    });
  }

  function renderConfusionMatrix(cm) {
    const container = document.getElementById("confusion-matrix");
    if (!container || !window.Plotly) return;

    const z = cm.matrix;
    const labels = cm.labels.map(String);

    Plotly.newPlot(container, [{
      z,
      x: labels,
      y: labels,
      type: "heatmap",
      colorscale: [
        [0, "rgba(15,23,42,1)"],
        [0.5, "rgba(37,99,235,0.5)"],
        [1, "rgba(37,99,235,1)"],
      ],
      showscale: true,
      colorbar: { tickfont: { color: "#94a3b8", family: "Inter" } },
    }], {
      paper_bgcolor: "rgba(0,0,0,0)",
      plot_bgcolor: "rgba(0,0,0,0)",
      font: { color: "#94a3b8", family: "Inter" },
      xaxis: { title: "Predicted", tickvals: labels, side: "bottom" },
      yaxis: { title: "Actual", tickvals: labels, autorange: "reversed" },
      margin: { l: 60, r: 20, t: 20, b: 60 },
    }, { responsive: true, displayModeBar: false });
  }

  /* ------------------------------------------------------------------
     DOWNLOAD REPORT
     ------------------------------------------------------------------ */
  const btnDownload = document.getElementById("btn-download-report");
  if (btnDownload) {
    btnDownload.addEventListener("click", () => {
      if (predictionHistory.length === 0) { alert("No predictions to export."); return; }
      let csv = "Digit,Confidence(%),Time\n";
      predictionHistory.forEach((h) => { csv += `${h.digit},${h.confidence},${h.time}\n`; });
      const blob = new Blob([csv], { type: "text/csv" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "prediction_report.csv";
      a.click();
      URL.revokeObjectURL(url);
    });
  }

  /* ------------------------------------------------------------------
     INIT
     ------------------------------------------------------------------ */
  window.addEventListener("load", () => {
    initCanvas();
    loadDashboard();
  });
  window.addEventListener("resize", initCanvas);
})();
