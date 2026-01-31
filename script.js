async function addStudent() {
    const name = document.getElementById("name").value.trim();
    const age = document.getElementById("age").value.trim();

    if (!name || !age) {
        alert("Please enter name and age");
        return;
    }

    // Convert age to number
    const ageNum = parseInt(age);
    if (isNaN(ageNum) || ageNum <= 0) {
        alert("Please enter a valid age (positive number)");
        return;
    }

    try {
        const response = await fetch(API_BASE + "/students", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name, age: ageNum })
        });

        if (!response.ok) {
            const error = await response.json();
            if (response.status === 503) {
                alert("Database is not connected. Please make sure MongoDB is running and try again.");
            } else {
                alert(`Error: ${error.error || "Failed to add student"}`);
            }
            return;
        }

        // Clear form fields
        document.getElementById("name").value = "";
        document.getElementById("age").value = "";

        // Reload students list
        loadStudents();
    } catch (err) {
        alert(`Error: ${err.message}`);
        console.error("Error adding student:", err);
    }
}

function setStatus(text, color) {
    const el = document.getElementById("status");
    if (!el) return;
    el.textContent = text;
    el.style.color = color || "inherit";
}

async function loadStudents() {
    const list = document.getElementById("list");
    if (!list) return;
    try {
        const res = await fetch(API_BASE + "/students", { cache: "no-store" });
        if (res.status === 503) {
            setStatus("Database: Not connected", "orange");
            const tip = isLocalhost() ? ' <a href="http://127.0.0.1:' + (window.location.port || "3000") + '/" style="color:#0066cc;">Try http://127.0.0.1:' + (window.location.port || "3000") + "/</a>" : "";
            list.innerHTML = "<li style='color: orange;'>Database not connected. Start MongoDB, then click Refresh." + tip + "</li>";
            return;
        }
        if (!res.ok) {
            setStatus("Database: Error (status " + res.status + ")", "orange");
            list.innerHTML = "<li style='color: red;'>Failed to load students.</li>";
            return;
        }
        let students;
        try {
            students = await res.json();
        } catch (_) {
            setStatus("Database: Invalid response", "orange");
            list.innerHTML = "<li style='color: red;'>Invalid response from server.</li>";
            return;
        }
        setStatus("Database: Connected", "green");
        list.innerHTML = "";
        if (students.length === 0) {
            list.innerHTML = "<li>No students found. Add a student to get started!</li>";
            return;
        }
        students.forEach(stu => {
            const li = document.createElement("li");
            li.innerHTML = `${stu.name} (${stu.age} yrs)
            <button onclick="deleteStudent('${stu._id}')">Delete</button>`;
            list.appendChild(li);
        });
    } catch (err) {
        console.error("Error loading students:", err);
        setStatus("Database: Server unreachable – is the app running on port 3000?", "red");
        const tip = isLocalhost() ? ' <a href="http://127.0.0.1:' + (window.location.port || "3000") + '/" style="color:#0066cc;">Try http://127.0.0.1:' + (window.location.port || "3000") + "/</a>" : "";
        list.innerHTML = "<li style='color: red;'>Error loading students. Is the server running?" + tip + "</li>";
    }
}

function isLocalhost() {
    const h = window.location.hostname;
    return h === "localhost" || h === "::1" || h === "[::1]";
}

async function deleteStudent(id) {
    if (!confirm("Are you sure you want to delete this student?")) {
        return;
    }

    try {
        const response = await fetch(API_BASE + "/students/" + id, { method: "DELETE" });
        
        if (!response.ok) {
            const error = await response.json();
            alert(`Error: ${error.error || error.message || "Failed to delete student"}`);
            return;
        }

        loadStudents();
    } catch (err) {
        alert(`Error: ${err.message}`);
        console.error("Error deleting student:", err);
    }
}

const API_BASE = (function () {
    const h = window.location.hostname;
    const p = window.location.port || "3000";
    if (h === "localhost" || h === "::1" || h === "[::1]") {
        return "http://127.0.0.1:" + p;
    }
    return window.location.origin;
})();

setStatus("Database: checking…", "inherit");
loadStudents();
setInterval(loadStudents, 3000);
