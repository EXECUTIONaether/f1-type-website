// =========================================================
// SHARED CALENDAR DATA (LIVE JOLPICA API + LOCAL FALLBACK)
// =========================================================
const CIRCUIT_TIMEZONES = {
    albert_park: "Australia/Melbourne",
    shanghai: "Asia/Shanghai",
    suzuka: "Asia/Tokyo",
    bahrain: "Asia/Bahrain",
    jeddah: "Asia/Riyadh",
    miami: "America/New_York",
    villeneuve: "America/Toronto",
    monaco: "Europe/Monaco",
    catalunya: "Europe/Madrid",
    red_bull_ring: "Europe/Vienna",
    silverstone: "Europe/London",
    spa: "Europe/Brussels",
    hungaroring: "Europe/Budapest",
    zandvoort: "Europe/Amsterdam",
    monza: "Europe/Rome",
    madrid: "Europe/Madrid",
    baku: "Asia/Baku",
    marina_bay: "Asia/Singapore",
    americas: "America/Chicago",
    rodriguez: "America/Mexico_City",
    interlagos: "America/Sao_Paulo",
    vegas: "America/Los_Angeles",
    losail: "Asia/Qatar",
    yas_marina: "Asia/Dubai",
    portimao: "Europe/Lisbon",
    istanbul: "Europe/Istanbul"
};

const FALLBACK_CALENDAR = [
    { r: "01", gp: "BAHRAIN GRAND PRIX", circuit: "Bahrain International Circuit, Sakhir", utc: "2027-03-14T15:00:00Z", trackTz: "Asia/Bahrain" },
    { r: "02", gp: "SAUDI ARABIAN GRAND PRIX", circuit: "Jeddah Corniche Circuit", utc: "2027-03-21T19:00:00Z", trackTz: "Asia/Riyadh" },
    { r: "03", gp: "AUSTRALIAN GRAND PRIX", circuit: "Albert Park Circuit, Melbourne", utc: "2027-04-04T04:00:00Z", trackTz: "Australia/Melbourne" },
    { r: "04", gp: "JAPANESE GRAND PRIX", circuit: "Suzuka Circuit", utc: "2027-04-11T06:00:00Z", trackTz: "Asia/Tokyo" },
    { r: "05", gp: "CHINESE GRAND PRIX", circuit: "Shanghai International Circuit", utc: "2027-04-18T07:00:00Z", trackTz: "Asia/Shanghai" },
    { r: "06", gp: "MIAMI GRAND PRIX", circuit: "Miami International Autodrome", utc: "2027-05-02T20:00:00Z", trackTz: "America/New_York" },
    { r: "07", gp: "CANADIAN GRAND PRIX", circuit: "Circuit Gilles-Villeneuve, Montreal", utc: "2027-05-23T19:00:00Z", trackTz: "America/Toronto" },
    { r: "08", gp: "MONACO GRAND PRIX", circuit: "Circuit de Monaco", utc: "2027-06-06T13:00:00Z", trackTz: "Europe/Monaco" },
    { r: "09", gp: "PORTUGUESE GRAND PRIX", circuit: "Algarve International Circuit, Portimão", utc: "2027-06-20T14:00:00Z", trackTz: "Europe/Lisbon" },
    { r: "10", gp: "BRITISH GRAND PRIX", circuit: "Silverstone Circuit", utc: "2027-07-04T14:00:00Z", trackTz: "Europe/London" },
    { r: "11", gp: "AUSTRIAN GRAND PRIX", circuit: "Red Bull Ring, Spielberg", utc: "2027-07-11T13:00:00Z", trackTz: "Europe/Vienna" },
    { r: "12", gp: "BELGIAN GRAND PRIX", circuit: "Spa-Francorchamps", utc: "2027-07-25T13:00:00Z", trackTz: "Europe/Brussels" },
    { r: "13", gp: "HUNGARIAN GRAND PRIX", circuit: "Hungaroring, Budapest", utc: "2027-08-01T13:00:00Z", trackTz: "Europe/Budapest" },
    { r: "14", gp: "ITALIAN GRAND PRIX", circuit: "Autodromo Nazionale Monza", utc: "2027-09-05T13:00:00Z", trackTz: "Europe/Rome" },
    { r: "15", gp: "SPANISH GRAND PRIX", circuit: "Madrid", utc: "2027-09-12T13:00:00Z", trackTz: "Europe/Madrid" },
    { r: "16", gp: "AZERBAIJAN GRAND PRIX", circuit: "Baku City Circuit", utc: "2027-09-26T11:00:00Z", trackTz: "Asia/Baku" },
    { r: "17", gp: "TURKISH GRAND PRIX", circuit: "Istanbul Park", utc: "2027-10-03T12:00:00Z", trackTz: "Europe/Istanbul" },
    { r: "18", gp: "SINGAPORE GRAND PRIX", circuit: "Marina Bay Street Circuit", utc: "2027-10-10T12:00:00Z", trackTz: "Asia/Singapore" },
    { r: "19", gp: "UNITED STATES GRAND PRIX", circuit: "COTA, Austin", utc: "2027-10-24T20:00:00Z", trackTz: "America/Chicago" },
    { r: "20", gp: "MEXICO CITY GRAND PRIX", circuit: "Autódromo Hermanos Rodríguez", utc: "2027-10-31T20:00:00Z", trackTz: "America/Mexico_City" },
    { r: "21", gp: "SÃO PAULO GRAND PRIX", circuit: "Interlagos", utc: "2027-11-07T17:00:00Z", trackTz: "America/Sao_Paulo" },
    { r: "22", gp: "LAS VEGAS GRAND PRIX", circuit: "Las Vegas Strip Circuit", utc: "2027-11-20T04:00:00Z", trackTz: "America/Los_Angeles" },
    { r: "23", gp: "QATAR GRAND PRIX", circuit: "Lusail International Circuit", utc: "2027-12-05T16:00:00Z", trackTz: "Asia/Qatar" },
    { r: "24", gp: "ABU DHABI GRAND PRIX", circuit: "Yas Marina Circuit", utc: "2027-12-12T13:00:00Z", trackTz: "Asia/Dubai" }
];

let calendarPromise = null;

function normalizeUtcTimestamp(dateStr, timeStr) {
    const cleanTime = (timeStr || "14:00:00Z").trim();
    const hasZone = /(?:Z|[+-]\d{2}:?\d{2})$/i.test(cleanTime);
    return `${dateStr}T${hasZone ? cleanTime : `${cleanTime}Z`}`;
}

function mapApiRaces(apiRaces) {
    return apiRaces.map(race => {
        const circuitId = race.Circuit?.circuitId || "";
        const circuitName = race.Circuit?.circuitName || "TBA";
        const locality = race.Circuit?.Location?.locality || "";

        return {
            r: String(race.round).padStart(2, "0"),
            gp: (race.raceName || "GRAND PRIX").toUpperCase(),
            circuit: locality ? `${circuitName}, ${locality}` : circuitName,
            utc: normalizeUtcTimestamp(race.date, race.time),
            trackTz: CIRCUIT_TIMEZONES[circuitId] || "UTC"
        };
    });
}

function getLiveCalendar() {
    if (calendarPromise) return calendarPromise;

    calendarPromise = (async () => {
        const now = new Date();
        const nextYear = now.getFullYear() + 1;
        const endpoints = [
            "https://api.jolpi.ca/ergast/f1/current.json",
            `https://api.jolpi.ca/ergast/f1/${nextYear}.json`
        ];

        for (const url of endpoints) {
            try {
                const res = await fetch(url);
                if (!res.ok) continue;
                const data = await res.json();
                const rawRaces = data?.MRData?.RaceTable?.Races || [];
                const mapped = mapApiRaces(rawRaces);

                // Use this season if it has at least one upcoming race
                if (mapped.some(r => new Date(r.utc) > now)) {
                    return mapped;
                }
            } catch (err) {
                console.warn("API fetch skipped:", url, err);
            }
        }

        return FALLBACK_CALENDAR;
    })();

    return calendarPromise;
}

// 1. NEXT-RACE COUNTDOWN (POWERED BY LIVE API)
(async function initCountdown() {
    const raceEl = document.getElementById("cdRace");
    const timerEl = document.getElementById("cdTimer");
    if (!raceEl || !timerEl) return;

    const races = await getLiveCalendar();

    function tickCountdown() {
        const now = new Date();
        const next = races.find(r => new Date(r.utc) > now);

        if (!next) {
            raceEl.textContent = "SEASON ARCHIVED — AWAITING NEXT CALENDAR";
            timerEl.textContent = "00D : 00H";
            return;
        }

        raceEl.textContent = next.gp.replace("GRAND PRIX", "GP");
        const diff = new Date(next.utc) - now;
        const d = Math.floor(diff / 864e5);
        const h = Math.floor(diff / 36e5) % 24;
        const m = Math.floor(diff / 6e4) % 60;
        const s = Math.floor(diff / 1e3) % 60;
        const pad = n => String(n).padStart(2, "0");
        timerEl.textContent = `${pad(d)}D : ${pad(h)}H : ${pad(m)}M : ${pad(s)}S`;
    }

    tickCountdown();
    setInterval(tickCountdown, 1000);
})();

// 2. ANIMATED CIRCUIT TELEMETRY
(function animateCircuit() {
    const track = document.getElementById("trackPath");
    const dot = document.getElementById("trackDot");
    const glow = document.getElementById("trackGlow");
    if (!track || !dot) return;

    const len = track.getTotalLength();
    let t = 0;

    function frame() {
        t = (t + 2.2) % len;
        const p = track.getPointAtLength(t);
        dot.setAttribute("cx", p.x);
        dot.setAttribute("cy", p.y);
        if (glow) {
            glow.setAttribute("cx", p.x);
            glow.setAttribute("cy", p.y);
        }
        requestAnimationFrame(frame);
    }
    frame();
})();

// 3. DRIVER OF THE DAY POLL
(function driverPoll() {
    const box = document.getElementById("pollOptions");
    const totalEl = document.getElementById("pollTotal");
    if (!box) return;

    const DRIVERS = [
        { id: "ver", name: "VERSTAPPEN // #01" },
        { id: "nor", name: "NORRIS // #04" },
        { id: "lec", name: "LECLERC // #16" },
        { id: "ham", name: "HAMILTON // #44" },
    ];

    let votes = JSON.parse(localStorage.getItem("f1_dotd_votes") || "{}");
    let myVote = localStorage.getItem("f1_dotd_mine");

    function save() {
        localStorage.setItem("f1_dotd_votes", JSON.stringify(votes));
        localStorage.setItem("f1_dotd_mine", myVote || "");
    }

    function renderButtons() {
        box.innerHTML = "";
        DRIVERS.forEach(d => {
            const btn = document.createElement("button");
            btn.className = "poll-option";
            btn.innerHTML = `<span>${d.name}</span><span>VOTE →</span>`;
            btn.addEventListener("click", () => {
                votes[d.id] = (votes[d.id] || 0) + 1;
                myVote = d.id;
                save();
                renderResults();
            });
            box.appendChild(btn);
        });
        if (totalEl) totalEl.textContent = "ONE TAP // STORED IN BROWSER CACHE";
    }

    function renderResults() {
        box.innerHTML = "";
        const total = Math.max(DRIVERS.reduce((s, d) => s + (votes[d.id] || 0), 0), 1);
        DRIVERS.forEach(d => {
            const pct = Math.round(((votes[d.id] || 0) / total) * 100);
            const row = document.createElement("div");
            row.style.marginTop = "12px";
            row.innerHTML = `
                <div style="display:flex; justify-content:space-between; font-size:12px; font-weight:700;">
                    <span>${d.name}${d.id === myVote ? " ★" : ""}</span><span>${pct}%</span>
                </div>
                <div class="poll-bar"><div class="poll-fill" data-pct="${pct}"></div></div>`;
            box.appendChild(row);
        });
        requestAnimationFrame(() =>
            box.querySelectorAll(".poll-fill").forEach(f => f.style.width = f.dataset.pct + "%")
        );
        if (totalEl) {
            totalEl.innerHTML = `${total} BALLOTS · <a href="#" id="changeVote" style="color:var(--safety-orange)">RESET VOTE</a>`;
            const resetLink = document.getElementById("changeVote");
            if (resetLink) {
                resetLink.addEventListener("click", e => {
                    e.preventDefault();
                    if (myVote && votes[myVote] > 0) votes[myVote]--;
                    myVote = null;
                    save();
                    renderButtons();
                });
            }
        }
    }

    myVote ? renderResults() : renderButtons();
})();

// 4. VIDEO PAGE CATEGORY FILTER
(function videoFilter() {
    const btns = document.querySelectorAll(".filter-btn");
    const items = document.querySelectorAll(".video-item");
    if (!btns.length) return;

    btns.forEach(btn => {
        btn.addEventListener("click", () => {
            btns.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            const filter = btn.dataset.filter;
            items.forEach(item => {
                item.style.display = (filter === "all" || item.dataset.cat === filter) ? "flex" : "none";
            });
        });
    });
})();

// 5. GRILL THE GRID TRIVIA GAME
(function grillTheGrid() {
    const qEl = document.getElementById("gtgQuestion");
    const choicesEl = document.getElementById("gtgChoices");
    const scoreEl = document.getElementById("gtgScore");
    const progEl = document.getElementById("gtgProgress");
    const fbEl = document.getElementById("gtgFeedback");
    if (!qEl) return;

    const QUESTIONS = [
        { q: "WHICH CIRCUIT FEATURES THE FAMOUS '130R' HIGH-SPEED CORNER?", opts: ["Suzuka", "Monza", "Interlagos", "Spa"], ans: 0 },
        { q: "WHO HOLDS THE RECORD FOR MOST CONSECUTIVE F1 WINS (10)?", opts: ["Lewis Hamilton", "Sebastian Vettel", "Max Verstappen", "Michael Schumacher"], ans: 2 },
        { q: "WHAT COLOR FLAG WARNS DRIVERS OF A SLIPPERY SURFACE / OIL?", opts: ["Blue", "Yellow & Red Stripes", "White", "Black & White"], ans: 1 },
        { q: "WHICH TEAM ORIGINALLY RAN THE ICONIC AQUA-BLUE 'LEYTON HOUSE' LIVERY?", opts: ["March Engineering", "Jordan", "Tyrrell", "Benetton"], ans: 0 }
    ];

    let idx = 0, score = 0;

    function loadQ() {
        if (idx >= QUESTIONS.length) {
            progEl.textContent = "CHALLENGE COMPLETE";
            qEl.textContent = `FINAL TALLY: ${score} OUT OF ${QUESTIONS.length} CORRECT`;
            choicesEl.innerHTML = `<button class="poll-option" onclick="location.reload()">PLAY AGAIN ↻</button>`;
            fbEl.textContent = score === 4 ? "PADDOCK CHAMPION! FULL MARKS." : "SOLID RUN — BACK TO THE SIMULATOR.";
            return;
        }
        const curr = QUESTIONS[idx];
        progEl.textContent = `QUESTION 0${idx + 1} OF 0${QUESTIONS.length}`;
        qEl.textContent = curr.q;
        fbEl.textContent = "";
        choicesEl.innerHTML = "";

        curr.opts.forEach((opt, i) => {
            const btn = document.createElement("button");
            btn.className = "poll-option";
            btn.innerHTML = `<span>0${i + 1} // ${opt}</span><span>SELECT</span>`;
            btn.onclick = () => {
                if (i === curr.ans) {
                    score++;
                    fbEl.style.color = "#137333";
                    fbEl.textContent = "✓ PURPLE SECTOR! CORRECT.";
                } else {
                    fbEl.style.color = "#e10600";
                    fbEl.textContent = `✕ BOX, BOX! ANSWER WAS ${curr.opts[curr.ans].toUpperCase()}.`;
                }
                scoreEl.textContent = `SCORE: ${score} / ${QUESTIONS.length}`;
                idx++;
                setTimeout(loadQ, 1100);
            };
            choicesEl.appendChild(btn);
        });
    }
    loadQ();
})();

// 6. ADAPTABLE RACE SCHEDULE & BREAK CALCULATOR (POWERED BY LIVE API)
(async function initSchedule() {
    const feed = document.getElementById("scheduleFeed");
    if (!feed) return;

    feed.innerHTML = `<p style="text-align:center; padding:30px; color:#aaa;">SYNCING FIA CALENDAR TELEMETRY...</p>`;

    const calendarData = await getLiveCalendar();

    let selectedMode = "local";
    const userTz = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
    const tzLabel = document.getElementById("activeTzLabel");
    const clockEl = document.getElementById("liveClock");

    function updateHeaderClock() {
        const now = new Date();
        if (clockEl) {
            clockEl.textContent = "SYS TIME: " + now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        }
    }
    setInterval(updateHeaderClock, 1000);
    updateHeaderClock();

    function formatRaceTime(utcString, trackTz) {
        const dateObj = new Date(utcString);
        const targetTz = selectedMode === "local" ? userTz : (selectedMode === "UTC" ? "UTC" : trackTz);

        const dateStr = new Intl.DateTimeFormat("en-GB", {
            weekday: "short", day: "2-digit", month: "short", year: "numeric", timeZone: targetTz
        }).format(dateObj).toUpperCase();

        const timeStr = new Intl.DateTimeFormat("en-GB", {
            hour: "2-digit", minute: "2-digit", timeZoneName: "short", timeZone: targetTz
        }).format(dateObj).toUpperCase();

        return { dateStr, timeStr };
    }

    function getBreakLabel(currentUtc, nextUtc) {
        const diffMs = new Date(nextUtc) - new Date(currentUtc);
        const days = Math.round(diffMs / (1000 * 60 * 60 * 24));
        const weeks = Math.floor(days / 7);

        if (days <= 7) return { text: `// ${days}-DAY BREAK — BACK-TO-BACK DOUBLE HEADER //`, isShutdown: false };
        if (days >= 25) return { text: `// ${days}-DAY BREAK (${weeks} WEEKS) — MANDATORY SUMMER SHUTDOWN //`, isShutdown: true };
        return { text: `// ${days}-DAY BREAK (${weeks} WEEKS) — FACTORY DEVELOPMENT //`, isShutdown: false };
    }

    function renderSchedule() {
        if (tzLabel) {
            if (selectedMode === "local") tzLabel.textContent = `LOCAL BROWSER TIME (${userTz})`;
            else if (selectedMode === "UTC") tzLabel.textContent = "COORDINATED UNIVERSAL TIME (UTC // PIT WALL)";
            else tzLabel.textContent = "LOCAL CIRCUIT TIME (HOST CITY)";
        }

        const now = new Date();
        let nextFound = false;
        feed.innerHTML = "";

        calendarData.forEach((race, index) => {
            const raceDate = new Date(race.utc);
            const isPast = raceDate < now;
            let isNext = false;

            if (!isPast && !nextFound) {
                isNext = true;
                nextFound = true;
            }

            const { dateStr, timeStr } = formatRaceTime(race.utc, race.trackTz);
            const statusText = isPast ? "ARCHIVED // COMPLETED" : (isNext ? "★ NEXT DISPATCH" : "SCHEDULED");

            const card = document.createElement("div");
            card.className = `race-ticket ${isPast ? "completed" : ""} ${isNext ? "next-up" : ""}`;
            card.innerHTML = `
                <div class="ticket-round">
                    <span style="font-size:11px; letter-spacing:1px;">ROUND</span>
                    <strong style="font-family:var(--display); font-size:34px; line-height:1;">${race.r}</strong>
                </div>
                <div class="ticket-main">
                    <div style="display:flex; justify-content:space-between; align-items:center; font-size:11px; font-weight:700; margin-bottom:8px;">
                        <span>${statusText}</span>
                        <span>FIA GRADE 1</span>
                    </div>
                    <h2 style="font-family:var(--display); font-size:24px; line-height:1.1;">${race.gp}</h2>
                    <p style="font-size:12px; margin-top:6px; color:#444;">📍 ${race.circuit}</p>
                </div>
                <div class="ticket-time">
                    <div>
                        <span style="font-size:10px; font-weight:700; color:#555; display:block;">LIGHTS OUT</span>
                        <strong style="font-size:15px; display:block; margin-top:2px;">${dateStr}</strong>
                        <span style="font-family:var(--display); font-size:20px; font-weight:800; color:var(--f1-red);">${timeStr}</span>
                    </div>
                    <div class="barcode" style="height:20px; margin-top:12px;"></div>
                </div>
            `;
            feed.appendChild(card);

            if (index < calendarData.length - 1) {
                const brk = getBreakLabel(race.utc, calendarData[index + 1].utc);
                const divider = document.createElement("div");
                divider.className = "break-connector";
                divider.innerHTML = `<span class="break-pill ${brk.isShutdown ? "shutdown" : ""}">${brk.text}</span>`;
                feed.appendChild(divider);
            }
        });
    }

    document.querySelectorAll(".tz-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            document.querySelectorAll(".tz-btn").forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            selectedMode = btn.dataset.tz;
            renderSchedule();
        });
    });

    renderSchedule();
})();

// 7. FIRST-VISIT DISCLAIMER POPUP
(function initDisclaimerModal() {
    const STORAGE_KEY = "f1_archive_disclaimer_accepted_v1";

    function openModal() {
        if (document.getElementById("fanDisclaimerModal")) return;

        if (!document.getElementById("fanDisclaimerStyles")) {
            const style = document.createElement("style");
            style.id = "fanDisclaimerStyles";
            style.textContent = `
                .disclaimer-backdrop {
                    position: fixed;
                    inset: 0;
                    background: rgba(10, 10, 12, 0.85);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    padding: 20px;
                    z-index: 99999;
                }
                .disclaimer-box {
                    max-width: 480px;
                    width: 100%;
                    background: #f4f1ea;
                    color: #111114;
                    border: 2px solid #111114;
                    border-radius: 10px;
                    padding: 24px;
                    box-shadow: 0 18px 45px rgba(0, 0, 0, 0.55);
                }
            `;
            document.head.appendChild(style);
        }

        const modal = document.createElement("div");
        modal.id = "fanDisclaimerModal";
        modal.className = "disclaimer-backdrop";
        modal.setAttribute("role", "dialog");
        modal.setAttribute("aria-modal", "true");
        modal.innerHTML = `
            <div class="disclaimer-box">
                <span class="pill-tag">UNOFFICIAL FAN ARCHIVE</span>
                <h2 style="font-family: var(--display, sans-serif); font-size: 26px; margin: 10px 0 8px;">
                    FAN PROJECT NOTICE
                </h2>
                <p style="font-size: 13px; line-height: 1.5; margin-bottom: 12px;">
                    This is an independent, non-commercial fan-made website and is <strong>not</strong> affiliated with,
                    endorsed by, or connected to Formula 1, the FIA, or any participating teams or drivers.
                </p>
                <p style="font-size: 12px; color: #444; line-height: 1.45; margin-bottom: 18px;">
                    All Formula 1 trademarks, team/driver names, and third-party media remain the property of their
                    respective owners. Original site code and layout © 2026 F1 Archive Project.
                </p>
                <button type="button" id="acceptDisclaimerBtn" class="submit-btn" style="width: 100%;">
                    ENTER ARCHIVE →
                </button>
            </div>
        `;
        document.body.appendChild(modal);

        document.getElementById("acceptDisclaimerBtn").addEventListener("click", () => {
            localStorage.setItem(STORAGE_KEY, "true");
            modal.remove();
        });
    }

    if (!localStorage.getItem(STORAGE_KEY)) {
        openModal();
    }

    const reopenBtn = document.getElementById("reopenDisclaimerBtn");
    if (reopenBtn) {
        reopenBtn.addEventListener("click", e => {
            e.preventDefault();
            openModal();
        });
    }

    // 8. LIVE SEARCH FOR DRIVERS & TEAMS PAGES
(function initGridSearch() {
    function setupSearch(inputId, gridSelector, cardSelector, countId, itemLabel) {
        const input = document.getElementById(inputId);
        const grid = document.querySelector(gridSelector);
        if (!input || !grid) return;

        const cards = Array.from(grid.querySelectorAll(cardSelector));
        const countEl = document.getElementById(countId);

        function filterCards() {
            const query = input.value.trim().toLowerCase();
            let visibleCount = 0;

            cards.forEach(card => {
                const text = card.textContent.toLowerCase();
                const matches = !query || text.includes(query);
                card.style.display = matches ? "" : "none";
                if (matches) visibleCount++;
            });

            if (countEl) {
                countEl.textContent = `SHOWING ${visibleCount} OF ${cards.length} ${itemLabel}`;
            }
        }

        input.addEventListener("input", filterCards);
        filterCards();
    }

    setupSearch(
        "driverSearchInput",
        ".drivers-column-grid",
        ".driver-col-card",
        "driverCountLabel",
        "DRIVERS"
    );

    setupSearch(
        "teamSearchInput",
        ".teams-column-grid",
        ".team-col-card",
        "teamCountLabel",
        "CONSTRUCTORS"
    );
})();
})();