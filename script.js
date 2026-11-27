
/* =========================================
   HIREFLOW - MAIN JAVASCRIPT
========================================= */

const $ = (id) => document.getElementById(id);

const STORAGE = {
    referrals: "hireflow_demo_referrals",
    theme: "hireflow_theme",
    language: "hireflow_language"
};

let currentUser = null;
let currentLanguage = localStorage.getItem(STORAGE.language) || "en";

const STATUSES = [
    "Submitted",
    "Screening",
    "English Assessment",
    "Interview",
    "Accepted",
    "Rejected",
    "Paid"
];

const STATUS_MESSAGES = {
    "Submitted": "Your candidate is waiting for application review...",
    "Screening": "The candidate is moving through the screening stage!",
    "English Assessment": "Time to test those English skills!",
    "Interview": "Your candidate is entering the interview room!",
    "Accepted": "Congratulations! Your candidate has been accepted!",
    "Training": "The candidate is climbing towards success!",
    "Training Completed": "Amazing! Training completed successfully!",
    "Paid": "Reward unlocked! Your commission has been paid!",
    "Rejected": "Oops! Not this time. Your candidate needs another opportunity."
};

const STATUS_MESSAGES_AR = {
    "Submitted": "المرشح في انتظار مراجعة طلب التقديم...",
    "Screening": "المرشح في مرحلة مراجعة البيانات!",
    "English Assessment": "حان وقت اختبار مستوى اللغة الإنجليزية!",
    "Interview": "المرشح يدخل غرفة المقابلة!",
    "Accepted": "مبروك! تم قبول المرشح!",
    "Training": "المرشح يتسلق درجات النجاح!",
    "Training Completed": "رائع! تم إكمال التدريب بنجاح!",
    "Paid": "تم فتح المكافأة! تم صرف العمولة!",
    "Rejected": "للأسف لم يحالفه الحظ هذه المرة!"
};

/* =========================================
   DEMO SETTINGS
========================================= */

// ضعي روابط Google Forms الحقيقية هنا عند تجهيزها.
const JOB_OFFERS = [
    {
        id: 1,
        title: "English Customer Service",
        description: "Join a professional customer service team and support international customers.",
        salary: "Competitive Package",
        level: "B2 - C1",
        type: "On-site",
        age: "18+",
        reward: 1000,
        formUrl: "https://docs.google.com/forms/"
    },
    {
        id: 2,
        title: "Customer Support",
        description: "Help customers, solve problems and deliver excellent service experiences.",
        salary: "Competitive Package",
        level: "B1 - B2",
        type: "Hybrid",
        age: "18+",
        reward: 1000,
        formUrl: "https://docs.google.com/forms/"
    }
];

// قيمة تجريبية فقط. حددي المبلغ الحقيقي من الإدارة.
const DEFAULT_COMMISSION = 1000;

/* =========================================
   STORAGE
========================================= */

function getReferrals() {
    try {
        return JSON.parse(localStorage.getItem(STORAGE.referrals)) || [];
    } catch {
        return [];
    }
}

function saveReferrals(data) {
    localStorage.setItem(STORAGE.referrals, JSON.stringify(data));
}

function formatMoney(amount) {
    return new Intl.NumberFormat("en-EG").format(amount || 0) + " EGP";
}

/* =========================================
   THEME
========================================= */

function toggleTheme() {
    document.body.classList.toggle("dark");

    const dark = document.body.classList.contains("dark");

    localStorage.setItem(STORAGE.theme, dark ? "dark" : "light");

    $("themeBtn").innerHTML = dark
        ? '<i data-lucide="sun"></i>'
        : '<i data-lucide="moon"></i>';

    refreshIcons();
}

function loadTheme() {
    const theme = localStorage.getItem(STORAGE.theme);

    if (theme === "dark") {
        document.body.classList.add("dark");
        $("themeBtn").innerHTML = '<i data-lucide="sun"></i>';
    }

    refreshIcons();
}

/* =========================================
   LANGUAGE
========================================= */

function toggleLanguage() {
    currentLanguage = currentLanguage === "en" ? "ar" : "en";

    localStorage.setItem(STORAGE.language, currentLanguage);

    applyLanguage();
}

function applyLanguage() {
    const isArabic = currentLanguage === "ar";

    document.documentElement.lang = currentLanguage;
    document.documentElement.dir = isArabic ? "rtl" : "ltr";
    document.body.setAttribute("dir", isArabic ? "rtl" : "ltr");

    $("langBtn").textContent = isArabic ? "EN" : "AR";

    document.querySelectorAll("[data-en][data-ar]").forEach(element => {
        const value = element.getAttribute(
            isArabic ? "data-ar" : "data-en"
        );

        element.innerHTML = value;
    });

    renderOffers();

    if (currentUser?.role === "broker") {
        renderBrokerTab("overview");
    }

    if (currentUser?.role === "admin") {
        renderAdminTab("overview");
    }

    refreshIcons();
}

/* =========================================
   ICONS & TOASTS
========================================= */

function refreshIcons() {
    if (window.lucide) {
        lucide.createIcons();
    }
}

let toastTimer;

function showToast(message) {
    const toast = $("toast");

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 3000);
}

/* =========================================
   PAGE NAVIGATION
========================================= */

function showPage(page) {
    const pages = [
        "homePage",
        "loginPage",
        "brokerPage",
        "adminPage",
        "trackingPage"
    ];

    pages.forEach(id => {
        $(id).classList.add("hidden");
    });

    const pageMap = {
        home: "homePage",
        login: "loginPage",
        broker: "brokerPage",
        admin: "adminPage",
        tracking: "trackingPage"
    };

    const selected = $(pageMap[page]);

    if (selected) {
        selected.classList.remove("hidden");
    }

    window.scrollTo({ top: 0, behavior: "smooth" });

    refreshIcons();
}

/* =========================================
   JOB OFFERS
========================================= */

function renderOffers() {
    const grid = $("offersGrid");
    if (!grid) return;

    const isArabic = currentLanguage === "ar";

    grid.innerHTML = JOB_OFFERS.map(job => `
        <article class="offer-card">
            <div class="offer-top">
                <div class="offer-icon">
                    <i data-lucide="briefcase"></i>
                </div>
                <span class="open-tag">
                    ${isArabic ? "متاح للتقديم" : "● Open Position"}
                </span>
            </div>

            <h3>${job.title}</h3>

            <p>${job.description}</p>

            <div class="offer-tags">
                <span>English: ${job.level}</span>
                <span>${job.type}</span>
                <span>${job.age}</span>
            </div>

            <div class="offer-bottom">
                <div>
                    <div class="offer-reward">${formatMoney(job.reward)}</div>
                    <small>${isArabic ? "مكافأة السمسار بعد التدريب" : "Referral reward after training"}</small>
                </div>

                <button class="btn btn-primary" onclick="applyForJob(${job.id})">
                    ${isArabic ? "قدّم الآن" : "Apply Now"}
                </button>
            </div>
        </article>
    `).join("");

    refreshIcons();
}

function applyForJob(id) {
    const job = JOB_OFFERS.find(item => item.id === id);

    if (!job) return;

    if (!job.formUrl || !job.formUrl.startsWith("https://")) {
        showToast("The application form is not available yet.");
        return;
    }

    window.open(job.formUrl, "_blank", "noopener,noreferrer");
}

/* =========================================
   AUTHENTICATION - FRONTEND DEMO ONLY
========================================= */

async function login() {
    const email = $("loginEmail").value.trim();
    const password = $("loginPassword").value;
    const selectedRole = $("loginRole").value;

    if (!email || !password) {
        showToast("Please enter your email and password.");
        return;
    }

    try {
        const response = await fetch("/api/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ email, password })
        });

        const result = await response.json();

        if (!response.ok) {
            showToast(result.error || "Login failed.");
            return;
        }

        const accountIsHR = result.user.role === "hr";

        if ((selectedRole === "hr") !== accountIsHR) {
            await fetch("/api/logout", { method: "POST" });
            showToast("Choose the correct account type.");
            return;
        }

        currentUser = {
            email: result.user.email,
            name: result.user.full_name,
            role: accountIsHR ? "admin" : "broker"
        };

        await loadReferralsFromServer();

        if (accountIsHR) {
            showPage("admin");
            renderAdminTab("overview");
        } else {
            $("brokerName").textContent = currentUser.name;
            showPage("broker");
            renderBrokerTab("overview");
        }
    } catch (error) {
        showToast("Could not reach the local server. Start HireFlow first.");
    }
}

async function loadReferralsFromServer() {
    const response = await fetch("/api/candidates");
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Could not load referrals.");

    const referrals = (result.candidates || []).map(candidate => ({
        id: candidate.referral_code,
        name: candidate.full_name,
        phone: candidate.phone,
        email: candidate.email,
        job: candidate.job_title,
        commission: Number(candidate.commission || DEFAULT_COMMISSION),
        brokerEmail: candidate.broker_email,
        status: candidate.status,
        paid: Boolean(candidate.is_paid),
        createdAt: candidate.created_at
    }));

    saveReferrals(referrals);
    return referrals;
}

async function logout() {
    try {
        await fetch("/api/logout", { method: "POST" });
    } finally {
        currentUser = null;
        saveReferrals([]);
        showPage("home");
        showToast("You have logged out.");
    }
}

/* =========================================
   BROKER DASHBOARD
========================================= */

function brokerTab(tab, button) {
    document.querySelectorAll("#brokerPage .side-link")
        .forEach(item => item.classList.remove("active"));

    if (button) button.classList.add("active");

    renderBrokerTab(tab);
}

function myReferrals() {
    if (!currentUser) return [];

    return getReferrals().filter(ref =>
        ref.brokerEmail === currentUser.email
    );
}

function renderBrokerTab(tab) {
    const content = $("brokerContent");
    if (!content) return;

    const referrals = myReferrals();

    const total = referrals.length;

    const completed = referrals.filter(ref =>
        ["Training Completed", "Paid"].includes(ref.status)
    ).length;

    const pending = referrals.filter(ref =>
        ["Training", "Training Completed"].includes(ref.status)
    ).reduce((sum, ref) => {
        return sum + (
            ref.status === "Accepted" && !ref.paid
                ? ref.commission
                : 0
        );
    }, 0);

    const paid = referrals.filter(ref => ref.paid)
        .reduce((sum, ref) => sum + ref.commission, 0);

    if (tab === "overview") {
        content.innerHTML = `
            <div class="stats-grid">
                ${statCard("Total Referrals", total, "All candidates")}
                ${statCard("Completed Training", completed, "Successful candidates")}
                ${statCard("Pending Earnings", formatMoney(pending), "Awaiting payment")}
                ${statCard("Paid Earnings", formatMoney(paid), "Received commissions")}
            </div>

            <div class="content-card">
                <div class="content-header">
                    <h3>Quick Actions</h3>
                </div>

                <button class="btn btn-primary" onclick="renderBrokerTab('add')">
                    + Add New Referral
                </button>

                <button class="btn btn-outline" onclick="renderBrokerTab('referrals')">
                    View My Referrals
                </button>
            </div>

            <div class="content-card">
                <h3>Recent Referrals</h3>
                ${referrals.length ? referralsTable(referrals.slice(-5)) :
                    '<div class="empty-state">No referrals yet. Start by adding your first candidate.</div>'}
            </div>
        `;
    }

    else if (tab === "add") {
        content.innerHTML = `
            <div class="content-card">
                <h3>Add New Candidate</h3>
                <p class="muted-text">Only share your friend's details after getting their consent.</p>

                <form id="referralForm">
                    <div class="form-grid">
                        <div class="form-field">
                            <label>Candidate Full Name *</label>
                            <input name="full_name" required maxlength="120" placeholder="Full name">
                        </div>

                        <div class="form-field">
                            <label>Phone Number *</label>
                            <input name="phone" type="tel" required placeholder="01xxxxxxxxx">
                        </div>

                        <div class="form-field">
                            <label>Email Address</label>
                            <input name="email" type="email" placeholder="example@email.com">
                        </div>

                        <div class="form-field">
                            <label>Job Position *</label>
                            <select name="job_title" required>
                                ${JOB_OFFERS.map(job =>
                                    `<option value="${escapeHTML(job.title)}">${escapeHTML(job.title)}</option>`
                                ).join("")}
                            </select>
                        </div>

                        <label class="form-field consent-field">
                            <span><input name="consent" type="checkbox" required>
                            My friend agreed to share these details.</span>
                        </label>
                    </div>

                    <div class="form-actions">
                        <button type="submit" class="btn btn-primary">Submit Candidate</button>
                    </div>
                </form>
            </div>
        `;

        $("referralForm").addEventListener("submit", addReferral);
    }

    else if (tab === "referrals") {
        content.innerHTML = `
            <div class="content-card">
                <div class="content-header">
                    <h3>My Referrals (${total})</h3>
                    <button class="btn btn-primary" onclick="renderBrokerTab('add')">
                        + Add Referral
                    </button>
                </div>

                ${total ? referralsTable(referrals) :
                    '<div class="empty-state">You have not referred anyone yet.</div>'}
            </div>
        `;
    }

    else if (tab === "tracking") {
        content.innerHTML = `
            <div class="content-card">
                <h3>Track a Candidate</h3>
                <p class="muted-text">Search using the referral tracking code.</p>

                <form onsubmit="searchMyCandidate(event)">
                    <input class="search-input" id="brokerSearchId"
                        placeholder="Enter referral code (HF-C...)" required>
                    <br><br>
                    <button class="btn btn-primary">Search Candidate</button>
                </form>
            </div>
        `;
    }

    else if (tab === "earnings") {
        content.innerHTML = `
            <div class="stats-grid">
                ${statCard("Pending Earnings", formatMoney(pending), "Awaiting payment")}
                ${statCard("Total Paid", formatMoney(paid), "Completed payments")}
            </div>

            <div class="content-card">
                <h3>Commission History</h3>
                <div class="table-wrap">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Candidate</th>
                                <th>Commission</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${referrals.map(ref => `
                                <tr>
                                    <td>${escapeHTML(ref.name)}</td>
                                    <td>${formatMoney(ref.commission)}</td>
                                    <td>${statusBadge(ref.paid ? "Paid" :
                                        ref.status === "Training Completed" ? "Eligible" : "Pending")}</td>
                                </tr>
                            `).join("") || `<tr><td colspan="3">No earnings yet.</td></tr>`}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    }

    refreshIcons();
}

/* =========================================
   ADD REFERRAL - DEMO
========================================= */

async function addReferral(event) {
    event.preventDefault();

    const formData = new FormData(event.target);
    const candidate = {
        full_name: String(formData.get("full_name") || "").trim(),
        phone: String(formData.get("phone") || "").trim(),
        email: String(formData.get("email") || "").trim(),
        job_title: String(formData.get("job_title") || "").trim(),
        consent: formData.get("consent") === "on"
    };

    try {
        const response = await fetch("/api/candidates", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(candidate)
        });
        const result = await response.json();

        if (!response.ok) {
            showToast(result.error || "Could not submit candidate.");
            return;
        }

        await loadReferralsFromServer();
        showToast(`Submitted. Tracking code: ${result.referral_code}`);
        renderBrokerTab("referrals");
    } catch (error) {
        showToast("Could not reach the server. Start HireFlow first.");
    }
}

/* =========================================
   REFERRAL TABLE
========================================= */

function referralsTable(referrals) {
    return `
        <div class="table-wrap">
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Candidate</th>
                        <th>Job</th>
                        <th>Status</th>
                        <th>Tracking</th>
                    </tr>
                </thead>

                <tbody>
                    ${referrals.map(ref => `
                        <tr>
                            <td>
                                <strong>${escapeHTML(ref.name)}</strong><br>
                                <small>${ref.id}</small>
                            </td>
                            <td>${escapeHTML(ref.job)}</td>
                            <td>${statusBadge(ref.status)}</td>
                            <td>
                                <button class="small-btn"
                                    onclick="openTracking('${ref.id}')">
                                    View Journey
                                </button>
                            </td>
                        </tr>
                    `).join("")}
                </tbody>
            </table>
        </div>
    `;
}

/* =========================================
   SEARCH CANDIDATE
========================================= */

function searchMyCandidate(event) {
    event.preventDefault();

    const id = $("brokerSearchId").value.trim();

    const candidate = myReferrals().find(ref =>
        ref.id.toLowerCase() === id.toLowerCase()
    );

    if (!candidate) {
        showToast("Candidate not found in your referrals.");
        return;
    }

    openTracking(candidate.id);
}

/* =========================================
   ADMIN DASHBOARD
========================================= */

function adminTab(tab, button) {
    document.querySelectorAll("#adminPage .side-link")
        .forEach(item => item.classList.remove("active"));

    if (button) button.classList.add("active");

    renderAdminTab(tab);
}

function renderAdminTab(tab) {
    const content = $("adminContent");
    const referrals = getReferrals();

    if (!content) return;

    if (tab === "overview") {
        const completed = referrals.filter(ref =>
            ["Training Completed", "Paid"].includes(ref.status)
        ).length;

        content.innerHTML = `
            <div class="stats-grid">
                ${statCard("Total Candidates", referrals.length, "All submissions")}
                ${statCard("Training Completed", completed, "Eligible candidates")}
                ${statCard("Active Brokers", new Set(referrals.map(r => r.brokerEmail)).size, "With referrals")}
                ${statCard("Total Paid", formatMoney(
                    referrals.filter(r => r.paid)
                    .reduce((sum,r)=>sum+r.commission,0)
                ), "Paid commissions")}
            </div>

            <div class="content-card">
                <h3>Recent Candidates</h3>
                ${adminCandidatesTable(referrals.slice().reverse().slice(0,8))}
            </div>
        `;
    }

    else if (tab === "candidates") {
        content.innerHTML = `
            <div class="content-card">
                <div class="content-header">
                    <h3>All Candidates</h3>
                    <input class="search-input" id="adminSearch"
                        style="max-width:240px"
                        placeholder="Search by demo National ID">
                </div>
                ${adminCandidatesTable(referrals)}
            </div>
        `;

        $("adminSearch").addEventListener("input", event => {
            const query = event.target.value.trim();

            const filtered = referrals.filter(ref =>
                ref.nationalId.includes(query) ||
                ref.id.toLowerCase().includes(query.toLowerCase()) ||
                ref.name.toLowerCase().includes(query.toLowerCase())
            );

            $("adminCandidateRows").innerHTML = candidateRows(filtered);
        });
    }

    else if (tab === "brokers") {
        const brokers = [...new Set(referrals.map(r => r.brokerEmail))];

        content.innerHTML = `
            <div class="content-card">
                <h3>Broker Management</h3>
                <div class="table-wrap">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Email</th>
                                <th>Referrals</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${brokers.map(email => `
                                <tr>
                                    <td>${escapeHTML(email)}</td>
                                    <td>${referrals.filter(r => r.brokerEmail === email).length}</td>
                                </tr>
                            `).join("") || '<tr><td colspan="2">No brokers yet.</td></tr>'}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    }

    else if (tab === "offers") {
        content.innerHTML = `
            <div class="content-card">
                <h3>Job Offers & Rewards</h3>
                <div class="table-wrap">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Position</th>
                                <th>English</th>
                                <th>Reward</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${JOB_OFFERS.map(job => `
                                <tr>
                                    <td>${job.title}</td>
                                    <td>${job.level}</td>
                                    <td>${formatMoney(job.reward)}</td>
                                </tr>
                            `).join("")}
                        </tbody>
                    </table>
                </div>
                <p class="muted-text">To edit offers and form URLs, update JOB_OFFERS in script.js.</p>
            </div>
        `;
    }

    else if (tab === "commissions") {
        const eligible = referrals.filter(ref =>
            ref.status === "Accepted" && !ref.paid
        );

        const paid = referrals.filter(ref => ref.paid);

        content.innerHTML = `
            <div class="content-card">
                <h3>Eligible Commissions</h3>
                ${commissionTable(eligible, true)}
            </div>

            <div class="content-card">
                <h3>Paid Commissions</h3>
                ${commissionTable(paid, false)}
            </div>
        `;
    }

    refreshIcons();
}

/* =========================================
   ADMIN CANDIDATE TABLE
========================================= */

function adminCandidatesTable(referrals) {
    return `
        <div class="table-wrap">
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Candidate</th>
                        <th>Broker</th>
                        <th>Position</th>
                        <th>Status</th>
                        <th>Action</th>
                    </tr>
                </thead>
                <tbody id="adminCandidateRows">
                    ${candidateRows(referrals)}
                </tbody>
            </table>
        </div>
    `;
}

function candidateRows(referrals) {
    return referrals.map(ref => `
        <tr>
            <td>
                <strong>${escapeHTML(ref.name)}</strong><br>
                <small>${ref.id}</small>
            </td>
            <td>${escapeHTML(ref.brokerEmail)}</td>
            <td>${escapeHTML(ref.job)}</td>
            <td>${statusBadge(ref.status)}</td>
            <td>
                <button class="small-btn" onclick="editCandidate('${ref.id}')">
                    Update Status
                </button>
            </td>
        </tr>
    `).join("") || '<tr><td colspan="5">No candidates found.</td></tr>';
}

/* =========================================
   UPDATE CANDIDATE STATUS
========================================= */

async function editCandidate(id) {
    const referrals = getReferrals();
    const candidate = referrals.find(ref => ref.id === id);
    if (!candidate) return;

    const options = STATUSES.map((status, index) => `${index + 1}. ${status}`).join("\n");
    const choice = prompt("Choose a new status by number:\n" + options,
        String(STATUSES.indexOf(candidate.status) + 1));
    if (choice === null) return;

    const index = Number(choice) - 1;
    if (!Number.isInteger(index) || index < 0 || index >= STATUSES.length) {
        showToast("Invalid status.");
        return;
    }

    try {
        const response = await fetch(`/api/candidates/${encodeURIComponent(id)}/status`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ status: STATUSES[index] })
        });
        const result = await response.json();
        if (!response.ok) {
            showToast(result.error || "Could not update candidate status.");
            return;
        }
        await loadReferralsFromServer();
        showToast("Candidate status updated.");
        renderAdminTab("candidates");
    } catch {
        showToast("Could not reach the server.");
    }
}

/* =========================================
   COMMISSIONS
========================================= */

function commissionTable(referrals, canPay) {
    if (!referrals.length) {
        return '<div class="empty-state">No records available.</div>';
    }

    return `
        <div class="table-wrap">
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Candidate</th>
                        <th>Broker</th>
                        <th>Amount</th>
                        <th>Action</th>
                    </tr>
                </thead>
                <tbody>
                    ${referrals.map(ref => `
                        <tr>
                            <td>${escapeHTML(ref.name)}</td>
                            <td>${escapeHTML(ref.brokerEmail)}</td>
                            <td>${formatMoney(ref.commission)}</td>
                            <td>
                                ${canPay
                                    ? `<button class="small-btn" onclick="payCommission('${ref.id}')">Mark as Paid</button>`
                                    : '<span class="status success">Paid</span>'
                                }
                            </td>
                        </tr>
                    `).join("")}
                </tbody>
            </table>
        </div>
    `;
}

function payCommission(id) {
    const referrals = getReferrals();

    const candidate = referrals.find(ref => ref.id === id);

    if (!candidate || candidate.status !== "Accepted") {
        showToast("Candidate must be accepted before payment.");
        return;
    }

    if (!confirm("Confirm this commission as paid?")) return;

    fetch(`/api/candidates/${encodeURIComponent(id)}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "Paid" })
    }).then(async response => {
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "Payment update failed.");
        await loadReferralsFromServer();
        showToast("Commission marked as paid.");
        renderAdminTab("commissions");
    }).catch(error => showToast(error.message));
}

/* =========================================
   TRACKING PAGE
========================================= */

function openTracking(id) {
    const candidate = getReferrals().find(ref => ref.id === id);

    if (!candidate) {
        showToast("Candidate not found.");
        return;
    }

    if (currentUser?.role === "broker" &&
        candidate.brokerEmail !== currentUser.email) {
        showToast("You cannot access this candidate.");
        return;
    }

    $("trackingName").textContent = candidate.name;
    $("trackingPosition").textContent = candidate.job;

    renderJourney(candidate.status);

    showPage("tracking");
}

function renderJourney(status) {
    const character = $("gameCharacter");
    const scene = $("gameScene");
    const message = $("gameMessage");

    const steps = [
        { name: "Submitted", icon: "📝" },
        { name: "Screening", icon: "🔍" },
        { name: "English Assessment", icon: "🗣️" },
        { name: "Interview", icon: "🤝" },
        { name: "Accepted", icon: "🏆" }
    ];

    const stageIndex = {
        "Submitted": 0,
        "Screening": 1,
        "English Assessment": 2,
        "Interview": 3,
        "Accepted": 4,
        "Paid": 4,
        "Rejected": -1
    };

    const index = stageIndex[status] ?? 0;

    character.className = "game-character";
    scene.classList.remove("rejected");

    let progress = Math.max(0, index) * 25;

    if (status === "Accepted" || status === "Paid") progress = 100;

    $("progressText").textContent = progress + "%";
    $("progressBar").style.width = progress + "%";

    $("gameStage").textContent =
        status === "Rejected" ? "STOPPED" :
        "STAGE " + String(Math.max(index + 1, 1)).padStart(2, "0");

    message.textContent = currentLanguage === "ar"
        ? (STATUS_MESSAGES_AR[status] || STATUS_MESSAGES[status])
        : STATUS_MESSAGES[status];

    if (status === "Rejected") {
        character.textContent = "😵";
        character.classList.add("fallen");
        scene.classList.add("rejected");
    }

    else if (status === "Submitted") {
        character.textContent = "🧑";
    }

    else if (status === "Screening" || status === "English Assessment") {
        character.textContent = "🧑";
        character.classList.add("climbing");
    }

    else if (status === "Interview") {
        character.textContent = "🧑‍💼";
        character.classList.add("interview");
    }

    else {
        character.textContent = "🏆";
        character.classList.add("celebrate");
    }

    $("journeySteps").innerHTML = steps.map((step, i) => {
        let className = "";

        if (status !== "Rejected") {
            if (i < index || (index === 4 && i === 4)) {
                className = "done";
            } else if (i === index) {
                className = "active";
            }
        }

        return `
            <div class="journey-step ${className}">
                <span>${step.icon}</span>
                ${step.name}
            </div>
        `;
    }).join("");

    refreshIcons();
}

/* =========================================
   HELPERS
========================================= */

function statCard(title, value, subtitle) {
    return `
        <div class="stat-card">
            <span class="stat-title">${title}</span>
            <h3>${value}</h3>
            <small>${subtitle}</small>
        </div>
    `;
}

function statusBadge(status) {
    let type = "info";

    if (["Training Completed", "Paid", "Accepted"].includes(status)) {
        type = "success";
    }

    if (status === "Rejected") type = "danger";

    if (["Submitted", "Screening", "Interview", "Training"].includes(status)) {
        type = "warning";
    }

    return `<span class="status ${type}">${escapeHTML(status)}</span>`;
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

async function restoreSession() {
    try {
        const response = await fetch("/api/me");
        if (!response.ok) return;
        const result = await response.json();
        const user = result.user;
        currentUser = {
            email: user.email,
            name: user.full_name,
            role: user.role === "hr" ? "admin" : "broker"
        };
        await loadReferralsFromServer();
        if (currentUser.role === "admin") {
            showPage("admin");
            renderAdminTab("overview");
        } else {
            $("brokerName").textContent = currentUser.name;
            showPage("broker");
            renderBrokerTab("overview");
        }
    } catch (error) {
        console.error("Could not restore HireFlow session.", error);
    }
}

/* =========================================
   INITIALIZATION
========================================= */

document.addEventListener("DOMContentLoaded", () => {
    loadTheme();

    applyLanguage();

    renderOffers();

    refreshIcons();
    restoreSession();
});

