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
            date: new Date().toLocaleString()
        };

        let complaints = JSON.parse(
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
    });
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