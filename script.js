const complaintForm = document.getElementById("complaintForm");

if (complaintForm) {
    complaintForm.addEventListener("submit", function(event) {
        event.preventDefault();
        const textToAnalyze = (
    document.getElementById("title").value + " " +
    document.getElementById("description").value
).toLowerCase();

let aiCategory = "Other";
let department = "General Ward Office";
let priority = "Medium";

if (textToAnalyze.includes("drain") ||
    textToAnalyze.includes("flood") ||
    textToAnalyze.includes("water")) {
    aiCategory = "Drainage";
    department = "Drainage Department";
}

else if (textToAnalyze.includes("garbage") ||
         textToAnalyze.includes("waste") ||
         textToAnalyze.includes("plastic")) {
    aiCategory = "Waste Management";
    department = "Solid Waste Department";
}

else if (textToAnalyze.includes("light") ||
         textToAnalyze.includes("streetlight")) {
    aiCategory = "Street Lighting";
    department = "Street Lighting Department";
}

else if (textToAnalyze.includes("road") ||
         textToAnalyze.includes("pothole")) {
    aiCategory = "Roads";
    department = "Roads Department";
}

if (textToAnalyze.includes("flood") ||
    textToAnalyze.includes("danger") ||
    textToAnalyze.includes("school bus")) {
    priority = "High";
}

document.getElementById("aiResult").innerHTML =
    "Category: " + aiCategory +
    "<br>Department: " + department +
    "<br>Priority: " + priority;

        const complaint = {
            id: "CIV" + Date.now(),
            name: document.getElementById("name").value,
            title: document.getElementById("title").value,
            description: document.getElementById("description").value,
            category: document.getElementById("category").value,
            location: document.getElementById("location").value,
            status: "Pending",
            date: new Date().toLocaleString(),
            attachments: selectedFiles.map(item => ({
                name: item.file.name,
                size: item.file.size,
                type: item.file.type
            }))
        };

        function finishSubmit() {
            const complaints = JSON.parse(
                localStorage.getItem("complaints") || "[]"
            );

            complaints.push(complaint);

            localStorage.setItem(
                "complaints",
                JSON.stringify(complaints)
            );

            document.getElementById("message").innerHTML =
                "Complaint submitted successfully! Your ID: " + complaint.id;

            complaintForm.reset();
            clearSelectedFiles();
        }

        if (selectedFiles.length > 0) {
            simulateUpload(finishSubmit);
        } else {
            finishSubmit();
        }
    });
}

const mediaInput = document.getElementById("mediaInput");
const uploadBox = document.getElementById("uploadBox");
const previewList = document.getElementById("previewList");
const uploadProgress = document.getElementById("uploadProgress");
const progressFill = document.getElementById("progressFill");
const progressText = document.getElementById("progressText");
const uploadError = document.getElementById("uploadError");

const MAX_FILE_SIZE = 50 * 1024 * 1024;
let selectedFiles = [];

function formatFileSize(bytes) {
    if (bytes < 1024) {
        return bytes + " B";
    }
    if (bytes < 1024 * 1024) {
        return (bytes / 1024).toFixed(1) + " KB";
    }
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
}

function showUploadError(text) {
    if (!uploadError) {
        return;
    }
    uploadError.textContent = text;
    clearTimeout(showUploadError.timer);
    showUploadError.timer = setTimeout(() => {
        uploadError.textContent = "";
    }, 4000);
}

function renderPreviews() {
    if (!previewList) {
        return;
    }

    previewList.innerHTML = "";

    selectedFiles.forEach((item, index) => {
        const wrap = document.createElement("div");
        wrap.className = "preview-item";

        if (item.file.type.indexOf("image/") === 0) {
            const img = document.createElement("img");
            img.src = item.url;
            img.alt = item.file.name;
            wrap.appendChild(img);
        } else {
            const video = document.createElement("video");
            video.src = item.url;
            video.muted = true;
            video.preload = "metadata";
            video.controls = true;
            wrap.appendChild(video);
        }

        const meta = document.createElement("div");
        meta.className = "preview-meta";
        meta.textContent = item.file.name + " · " + formatFileSize(item.file.size);
        wrap.appendChild(meta);

        const remove = document.createElement("button");
        remove.type = "button";
        remove.className = "preview-remove";
        remove.setAttribute("aria-label", "Remove " + item.file.name);
        remove.textContent = "×";
        remove.addEventListener("click", () => {
            URL.revokeObjectURL(item.url);
            selectedFiles.splice(index, 1);
            renderPreviews();
        });
        wrap.appendChild(remove);

        previewList.appendChild(wrap);
    });
}

function addFiles(fileList) {
    const incoming = Array.from(fileList || []);

    incoming.forEach(file => {
        const isImage = file.type.indexOf("image/") === 0;
        const isVideo = file.type.indexOf("video/") === 0;

        if (!isImage && !isVideo) {
            showUploadError(file.name + " is not a photo or video.");
            return;
        }

        if (file.size > MAX_FILE_SIZE) {
            showUploadError(file.name + " is larger than 50 MB.");
            return;
        }

        selectedFiles.push({
            file: file,
            url: URL.createObjectURL(file)
        });
    });

    renderPreviews();
}

function clearSelectedFiles() {
    selectedFiles.forEach(item => {
        URL.revokeObjectURL(item.url);
    });

    selectedFiles = [];

    if (previewList) {
        previewList.innerHTML = "";
    }

    if (mediaInput) {
        mediaInput.value = "";
    }

    if (uploadProgress) {
        uploadProgress.hidden = true;
    }

    if (progressFill) {
        progressFill.style.width = "0%";
    }

    if (uploadError) {
        uploadError.textContent = "";
    }
}

function simulateUpload(onComplete) {
    if (!uploadProgress || !progressFill || !progressText) {
        onComplete();
        return;
    }

    const submitButton = complaintForm.querySelector("button[type='submit']");

    if (submitButton) {
        submitButton.disabled = true;
    }

    uploadProgress.hidden = false;
    progressFill.style.width = "0%";
    progressText.textContent = "Uploading 0%";

    let progress = 0;

    const timer = setInterval(() => {
        progress = Math.min(progress + Math.random() * 16 + 8, 100);
        progressFill.style.width = progress + "%";
        progressText.textContent = "Uploading " + Math.round(progress) + "%";

        if (progress >= 100) {
            clearInterval(timer);
            progressText.textContent = "Upload complete";

            setTimeout(() => {
                if (submitButton) {
                    submitButton.disabled = false;
                }
                onComplete();
            }, 350);
        }
    }, 180);
}

if (mediaInput) {
    mediaInput.addEventListener("change", event => {
        addFiles(event.target.files);
        mediaInput.value = "";
    });
}

if (uploadBox) {
    ["dragenter", "dragover"].forEach(type => {
        uploadBox.addEventListener(type, event => {
            event.preventDefault();
            uploadBox.classList.add("dragover");
        });
    });

    ["dragleave", "drop"].forEach(type => {
        uploadBox.addEventListener(type, event => {
            event.preventDefault();
            uploadBox.classList.remove("dragover");
        });
    });

    uploadBox.addEventListener("drop", event => {
        if (event.dataTransfer && event.dataTransfer.files.length > 0) {
            addFiles(event.dataTransfer.files);
        }
    });
}

function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, function(ch) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        }[ch];
    });
}

function attachmentsHtml(attachments) {
    if (!attachments || attachments.length === 0) {
        return "";
    }

    const chips = attachments.map(function(attachment) {
        const type = attachment.type || "";
        const icon = type.indexOf("image/") === 0 ? "📷" : "🎬";

        return '<span class="attachment-chip">' + icon + " " +
            escapeHtml(attachment.name) + "</span>";
    }).join("");

    return '<div class="attachments">' + chips + "</div>";
}
const trackForm = document.getElementById("trackForm");

if (trackForm) {
    trackForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const id = document.getElementById("complaintId")
            .value.trim();

        const complaints = JSON.parse(
            localStorage.getItem("complaints") || "[]"
        );

        const complaint = complaints.find(item => item.id === id);

        const result = document.getElementById("result");

        if (complaint) {
            result.innerHTML = `
                <div class="card">
                    <h3>Complaint Found!</h3>
                    <p><b>ID:</b> ${complaint.id}</p>
                    <p><b>Title:</b> ${complaint.title}</p>
                    <p><b>Category:</b> ${complaint.category}</p>
                    <p><b>Location:</b> ${complaint.location}</p>
                    <p><b>Status:</b> ${complaint.status}</p>
                    <p><b>Date:</b> ${complaint.date}</p>
                    ${attachmentsHtml(complaint.attachments)}
                </div>
            `;
        } else {
            result.textContent = "Complaint ID not found!";
        }
    });
}
const complaintList = document.getElementById("complaintList");

if (complaintList) {

    function loadDashboard() {
        const complaints = JSON.parse(
            localStorage.getItem("complaints") || "[]"
        );

        document.getElementById("total").textContent =
            complaints.length;

        document.getElementById("pending").textContent =
            complaints.filter(c => c.status === "Pending").length;

        document.getElementById("resolved").textContent =
            complaints.filter(c => c.status === "Resolved").length;

        complaintList.innerHTML = "";

        complaints.forEach((c, index) => {
            const card = document.createElement("div");
            card.className = "card";
            card.style.margin = "20px auto";
            card.style.maxWidth = "750px";

            card.innerHTML = `
                <h3>${c.title}</h3>
                <p><b>ID:</b> ${c.id}</p>
                <p><b>Category:</b> ${c.category}</p>
                <p><b>Location:</b> ${c.location}</p>
                <p><b>Description:</b> ${c.description}</p>
                <p><b>Status:</b> ${c.status}</p>
                ${attachmentsHtml(c.attachments)}

                <select class="statusSelect" data-index="${index}">
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Resolved">Resolved</option>
                </select>
            `;

            complaintList.appendChild(card);

            card.querySelector("select").value = c.status;
        });

        document.querySelectorAll(".statusSelect").forEach(select => {
            select.addEventListener("change", function() {
                const complaints = JSON.parse(
                    localStorage.getItem("complaints") || "[]"
                );

                complaints[this.dataset.index].status = this.value;

                localStorage.setItem(
                    "complaints",
                    JSON.stringify(complaints)
                );

                loadDashboard();
            });
        });
    }

    loadDashboard();
}