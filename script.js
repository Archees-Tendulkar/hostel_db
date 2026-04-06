const baseUrl = "http://localhost:5000";

function setMessage(text, color = "green") {
    const msg = document.getElementById("message");
    msg.innerText = text;
    msg.style.color = color;
}

function showSection(id) {
    document.querySelectorAll(".section").forEach(sec => sec.classList.remove("active"));
    document.getElementById(id).classList.add("active");
}

async function loadDashboard() {
    const res = await fetch(`${baseUrl}/dashboard`);
    const data = await res.json();
    document.getElementById("dashStudents").innerText = data.students;
    document.getElementById("dashHostels").innerText = data.hostels;
    document.getElementById("dashRooms").innerText = data.rooms;
    document.getElementById("dashAllocations").innerText = data.activeAllocations;
    document.getElementById("dashComplaints").innerText = data.pendingComplaints;
}

function clearStudentForm() {
    document.getElementById("student_id").value = "";
    document.getElementById("student_name").value = "";
    document.getElementById("student_gender").value = "";
    document.getElementById("student_department").value = "";
    document.getElementById("student_year").value = "";
    document.getElementById("student_phone").value = "";
}

async function loadStudents() {
    const search = document.getElementById("student_search").value || "";
    const res = await fetch(`${baseUrl}/students?search=${encodeURIComponent(search)}`);
    const data = await res.json();
    const tbody = document.getElementById("studentsTable");
    tbody.innerHTML = "";

    data.forEach(student => {
        tbody.innerHTML += `
            <tr>
                <td>${student.student_id}</td>
                <td>${student.name}</td>
                <td>${student.gender}</td>
                <td>${student.department}</td>
                <td>${student.year}</td>
                <td>${student.phone}</td>
                <td>
                    <button class="action-btn edit-btn" onclick='editStudent(${JSON.stringify(student)})'>Update</button>
                    <button class="action-btn delete-btn" onclick='deleteStudent(${student.student_id})'>Delete</button>
                </td>
            </tr>
        `;
    });

    populateStudentDropdowns(data);
}

function editStudent(student) {
    document.getElementById("student_id").value = student.student_id;
    document.getElementById("student_name").value = student.name;
    document.getElementById("student_gender").value = student.gender;
    document.getElementById("student_department").value = student.department;
    document.getElementById("student_year").value = student.year;
    document.getElementById("student_phone").value = student.phone;
    showSection("students");
}

async function saveStudent() {
    const id = document.getElementById("student_id").value;
    const payload = {
        name: document.getElementById("student_name").value.trim(),
        gender: document.getElementById("student_gender").value,
        department: document.getElementById("student_department").value.trim(),
        year: parseInt(document.getElementById("student_year").value),
        phone: document.getElementById("student_phone").value.trim()
    };

    if (!payload.name || !payload.gender || !payload.department || !payload.year || !payload.phone) {
        setMessage("Please fill all student fields", "red");
        return;
    }

    const url = id ? `${baseUrl}/students/${id}` : `${baseUrl}/students`;
    const method = id ? "PUT" : "POST";

    const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
    });

    const data = await res.json();
    if (res.ok) {
        setMessage(data.message, "green");
        clearStudentForm();
        loadStudents();
        loadDashboard();
    } else {
        setMessage(data.message, "red");
    }
}

async function deleteStudent(id) {
    if (!confirm("Delete this student?")) return;
    const res = await fetch(`${baseUrl}/students/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (res.ok) {
        setMessage(data.message, "green");
        loadStudents();
        loadDashboard();
    } else {
        setMessage(data.message, "red");
    }
}

async function loadHostels() {
    const res = await fetch(`${baseUrl}/hostels`);
    const data = await res.json();
    const tbody = document.getElementById("hostelsTable");
    tbody.innerHTML = "";

    data.forEach(hostel => {
        tbody.innerHTML += `
            <tr>
                <td>${hostel.hostel_id}</td>
                <td>${hostel.hostel_name}</td>
                <td>${hostel.hostel_type}</td>
                <td>${hostel.location}</td>
                <td><button class="action-btn delete-btn" onclick='deleteHostel(${hostel.hostel_id})'>Delete</button></td>
            </tr>
        `;
    });

    populateHostelDropdown(data);
}

async function addHostel() {
    const payload = {
        hostel_name: document.getElementById("hostel_name").value.trim(),
        hostel_type: document.getElementById("hostel_type").value,
        location: document.getElementById("hostel_location").value.trim()
    };

    if (!payload.hostel_name || !payload.hostel_type || !payload.location) {
        setMessage("Please fill all hostel fields", "red");
        return;
    }

    const res = await fetch(`${baseUrl}/hostels`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
    });

    const data = await res.json();
    if (res.ok) {
        setMessage(data.message, "green");
        document.getElementById("hostel_name").value = "";
        document.getElementById("hostel_type").value = "";
        document.getElementById("hostel_location").value = "";
        loadHostels();
        loadDashboard();
    } else {
        setMessage(data.message, "red");
    }
}

async function deleteHostel(id) {
    if (!confirm("Delete this hostel?")) return;
    const res = await fetch(`${baseUrl}/hostels/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (res.ok) {
        setMessage(data.message, "green");
        loadHostels();
        loadDashboard();
    } else {
        setMessage(data.message, "red");
    }
}

async function loadRooms() {
    const res = await fetch(`${baseUrl}/rooms`);
    const data = await res.json();
    const tbody = document.getElementById("roomsTable");
    tbody.innerHTML = "";

    data.forEach(room => {
        tbody.innerHTML += `
            <tr>
                <td>${room.room_id}</td>
                <td>${room.room_number}</td>
                <td>${room.hostel_name}</td>
                <td>${room.hostel_type}</td>
                <td>${room.floor}</td>
                <td>${room.capacity}</td>
                <td>${room.occupied}</td>
                <td><button class="action-btn delete-btn" onclick='deleteRoom(${room.room_id})'>Delete</button></td>
            </tr>
        `;
    });

    populateRoomDropdown(data);
}

async function addRoom() {
    const payload = {
        room_number: document.getElementById("room_number").value.trim(),
        capacity: parseInt(document.getElementById("room_capacity").value),
        floor: parseInt(document.getElementById("room_floor").value),
        hostel_id: parseInt(document.getElementById("room_hostel").value)
    };

    if (!payload.room_number || !payload.capacity || !payload.floor || !payload.hostel_id) {
        setMessage("Please fill all room fields", "red");
        return;
    }

    const res = await fetch(`${baseUrl}/rooms`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
    });

    const data = await res.json();
    if (res.ok) {
        setMessage(data.message, "green");
        document.getElementById("room_number").value = "";
        document.getElementById("room_capacity").value = "";
        document.getElementById("room_floor").value = "";
        document.getElementById("room_hostel").value = "";
        loadRooms();
        loadDashboard();
    } else {
        setMessage(data.message, "red");
    }
}

async function deleteRoom(id) {
    if (!confirm("Delete this room?")) return;
    const res = await fetch(`${baseUrl}/rooms/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (res.ok) {
        setMessage(data.message, "green");
        loadRooms();
        loadDashboard();
    } else {
        setMessage(data.message, "red");
    }
}

async function loadAllocations() {
    const res = await fetch(`${baseUrl}/allocations`);
    const data = await res.json();
    const tbody = document.getElementById("allocationsTable");
    tbody.innerHTML = "";

    data.forEach(a => {
        tbody.innerHTML += `
            <tr>
                <td>${a.allocation_id}</td>
                <td>${a.student_name}</td>
                <td>${a.hostel_name}</td>
                <td>${a.room_number}</td>
                <td>${a.allocation_date}</td>
                <td>${a.status}</td>
                <td>
                    ${a.status === "Active" ? `<button class="action-btn checkout-btn" onclick='checkoutAllocation(${a.allocation_id})'>Checkout</button>` : "-"}
                </td>
            </tr>
        `;
    });
}

async function addAllocation() {
    const payload = {
        student_id: parseInt(document.getElementById("allocation_student").value),
        room_id: parseInt(document.getElementById("allocation_room").value),
        allocation_date: document.getElementById("allocation_date").value,
        academic_year: document.getElementById("allocation_academic_year").value.trim()
    };

    if (!payload.student_id || !payload.room_id || !payload.allocation_date || !payload.academic_year) {
        setMessage("Please fill all allocation fields", "red");
        return;
    }

    const res = await fetch(`${baseUrl}/allocations`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
    });

    const data = await res.json();
    if (res.ok) {
        setMessage(data.message, "green");
        loadAllocations();
        loadRooms();
        loadDashboard();
    } else {
        setMessage(data.message, "red");
    }
}

async function checkoutAllocation(id) {
    const checkout_date = prompt("Enter checkout date in YYYY-MM-DD format");
    if (!checkout_date) return;

    const res = await fetch(`${baseUrl}/allocations/${id}/checkout`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ checkout_date })
    });

    const data = await res.json();
    if (res.ok) {
        setMessage(data.message, "green");
        loadAllocations();
        loadRooms();
        loadDashboard();
    } else {
        setMessage(data.message, "red");
    }
}

async function loadPayments() {
    const res = await fetch(`${baseUrl}/payments`);
    const data = await res.json();
    const tbody = document.getElementById("paymentsTable");
    tbody.innerHTML = "";

    data.forEach(p => {
        tbody.innerHTML += `
            <tr>
                <td>${p.payment_id}</td>
                <td>${p.student_name}</td>
                <td>${p.amount}</td>
                <td>${p.payment_date}</td>
                <td>${p.payment_mode}</td>
                <td>${p.payment_type}</td>
            </tr>
        `;
    });
}

async function addPayment() {
    const payload = {
        student_id: parseInt(document.getElementById("payment_student").value),
        amount: parseFloat(document.getElementById("payment_amount").value),
        payment_date: document.getElementById("payment_date").value,
        payment_mode: document.getElementById("payment_mode").value,
        payment_type: document.getElementById("payment_type").value.trim()
    };

    if (!payload.student_id || !payload.amount || !payload.payment_date || !payload.payment_mode || !payload.payment_type) {
        setMessage("Please fill all payment fields", "red");
        return;
    }

    const res = await fetch(`${baseUrl}/payments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
    });

    const data = await res.json();
    if (res.ok) {
        setMessage(data.message, "green");
        loadPayments();
    } else {
        setMessage(data.message, "red");
    }
}

async function loadComplaints() {
    const res = await fetch(`${baseUrl}/complaints`);
    const data = await res.json();
    const tbody = document.getElementById("complaintsTable");
    tbody.innerHTML = "";

    data.forEach(c => {
        tbody.innerHTML += `
            <tr>
                <td>${c.complaint_id}</td>
                <td>${c.student_name}</td>
                <td>${c.room_number}</td>
                <td>${c.complaint_type}</td>
                <td>${c.status}</td>
                <td>
                    <button class="action-btn status-btn" onclick="updateComplaintStatus(${c.complaint_id}, 'In Progress')">In Progress</button>
                    <button class="action-btn status-btn" onclick="updateComplaintStatus(${c.complaint_id}, 'Resolved')">Resolved</button>
                </td>
            </tr>
        `;
    });
}

async function addComplaint() {
    const payload = {
        student_id: parseInt(document.getElementById("complaint_student").value),
        room_id: parseInt(document.getElementById("complaint_room").value),
        complaint_date: document.getElementById("complaint_date").value,
        complaint_type: document.getElementById("complaint_type").value.trim(),
        description: document.getElementById("complaint_description").value.trim()
    };

    if (!payload.student_id || !payload.room_id || !payload.complaint_date || !payload.complaint_type || !payload.description) {
        setMessage("Please fill all complaint fields", "red");
        return;
    }

    const res = await fetch(`${baseUrl}/complaints`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
    });

    const data = await res.json();
    if (res.ok) {
        setMessage(data.message, "green");
        loadComplaints();
        loadDashboard();
    } else {
        setMessage(data.message, "red");
    }
}

async function updateComplaintStatus(id, status) {
    const res = await fetch(`${baseUrl}/complaints/${id}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status })
    });

    const data = await res.json();
    if (res.ok) {
        setMessage(data.message, "green");
        loadComplaints();
        loadDashboard();
    } else {
        setMessage(data.message, "red");
    }
}

function populateHostelDropdown(hostels) {
    const roomHostel = document.getElementById("room_hostel");
    roomHostel.innerHTML = `<option value="">Select Hostel</option>`;
    hostels.forEach(h => {
        roomHostel.innerHTML += `<option value="${h.hostel_id}">${h.hostel_name} (${h.hostel_type})</option>`;
    });
}

function populateStudentDropdowns(students) {
    const studentSelectors = [
        document.getElementById("allocation_student"),
        document.getElementById("payment_student"),
        document.getElementById("complaint_student")
    ];

    studentSelectors.forEach(select => {
        select.innerHTML = `<option value="">Select Student</option>`;
        students.forEach(s => {
            select.innerHTML += `<option value="${s.student_id}">${s.name}</option>`;
        });
    });
}

function populateRoomDropdown(rooms) {
    const allocationRoom = document.getElementById("allocation_room");
    const complaintRoom = document.getElementById("complaint_room");

    allocationRoom.innerHTML = `<option value="">Select Room</option>`;
    complaintRoom.innerHTML = `<option value="">Select Room</option>`;

    rooms.forEach(r => {
        allocationRoom.innerHTML += `<option value="${r.room_id}">${r.room_number} - ${r.hostel_name} (${r.hostel_type})</option>`;
        complaintRoom.innerHTML += `<option value="${r.room_id}">${r.room_number} - ${r.hostel_name}</option>`;
    });
}

async function init() {
    await loadDashboard();
    await loadStudents();
    await loadHostels();
    await loadRooms();
    await loadAllocations();
    await loadPayments();
    await loadComplaints();
}

init();