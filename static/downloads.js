    async function loadDownloads() {
      let container = document.getElementById("downloads");
      if (!container) return;
      let res = await fetch("/downloads");
      let data = await res.json();
      container.innerHTML = "";

      if (data.length === 0) {
        container.innerHTML = `
            <div class="text-center text-muted my-5 py-5 animate-in">
                <i class="bi bi-inbox fs-1 d-block mb-3"></i>
                No active downloads
            </div>`;
        return;
      }

      data.forEach((d, i) => {
        let card = document.createElement("div");
        card.className = "card bg-dark border-secondary overflow-hidden animate-in shadow-sm";
        card.style.animationDelay = `${i * 0.05}s`;
        
        let progressNum = parseFloat(d.progress) || 0;
        let isComplete = (d.progress === "100.00%");
        let statusText = isComplete ? "Ready" : d.status;
        
        let actionButtons = "";
        if (isComplete) {
            actionButtons = `
                <button class="btn btn-primary" onclick="watch('${d.name}')"><i class="bi bi-play-fill me-1"></i>Play</button>
                <button class="btn btn-outline-danger ms-auto" onclick="remove('${d.hash}')"><i class="bi bi-trash me-1"></i>Delete</button>
            `;
        } else {
            actionButtons = `
                <button class="btn btn-outline-warning" title="Pause" onclick="pause('${d.hash}')"><i class="bi bi-pause-fill"></i> Pause</button>
                <button class="btn btn-outline-info" title="Resume" onclick="resume('${d.hash}')"><i class="bi bi-play-fill"></i> Resume</button>
                <button class="btn btn-outline-danger ms-auto" title="Delete" onclick="remove('${d.hash}')"><i class="bi bi-trash"></i></button>
            `;
        }

        let stats = isComplete ? "" : `
            <div class="d-flex justify-content-between text-muted mt-2" style="font-size:0.85rem;">
                <span><i class="bi bi-speedometer2 me-1"></i>${d.speed}</span>
                <span><i class="bi bi-clock me-1"></i>${d.eta}</span>
            </div>
        `;

        let progressBarClass = isComplete ? "bg-success" : "bg-primary progress-bar-striped progress-bar-animated";

        card.innerHTML = `
            <div class="progress" style="height: 4px; border-radius: 0; background-color: rgba(255,255,255,0.05);">
                <div class="progress-bar ${progressBarClass}" role="progressbar" style="width: ${progressNum}%;"></div>
            </div>
            <div class="card-body p-3 p-md-4">
                <div class="d-flex justify-content-between align-items-start mb-2">
                    <h5 class="card-title mb-0 pe-3 text-white" style="font-size:1.1rem; line-height:1.4; word-break: break-word;">${d.name}</h5>
                    <span class="badge ${isComplete ? 'bg-success' : 'bg-secondary'}">${statusText}</span>
                </div>
                
                <div class="text-muted" style="font-size:0.85rem;">
                    <span class="me-3">Progress: <strong class="text-light">${d.progress}</strong></span>
                </div>
                
                ${stats}
                
                <div class="d-flex gap-2 mt-3 pt-3 border-top border-secondary align-items-center">
                    ${actionButtons}
                </div>
            </div>
        `;
        container.appendChild(card);
      });
    }

    async function watch(name) {
      let res = await fetch(`/watch/${name}`);
      if (res.status !== 200) {
        alert(`Failed to watch ${res.error}`);
      } else {
        window.location.href = `/controller`;
      }
    }

    async function remove(hash) {
      let res = await fetch(`/remove/${hash}`, { method: "DELETE" });
      if (res.status !== 200) {
        alert(`Failed to remove ${hash}`);
      } else {
        loadDownloads();
      }
    }

    async function pause(hash) {
      let res = await fetch(`/pause/${hash}`, { method: "POST" });
      if (res.status !== 200) {
        alert(`Failed to pause ${hash}`);
      } else {
        loadDownloads();
      }
    }

    async function resume(hash) {
      let res = await fetch(`/resume/${hash}`, { method: "POST" });
      if (res.status !== 200) {
        alert(`Failed to resume ${hash}`);
      } else {
        loadDownloads();
      }
    }

    setInterval(loadDownloads, 2000); // refresh every 2s
    window.onload = loadDownloads;
