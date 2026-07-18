// PitchPulse AI - FIFA World Cup 2026 Intelligence Hub
// Core Logic

document.addEventListener('DOMContentLoaded', () => {
    // UI Elements
    const splash = document.getElementById('splash');
    const topnav = document.getElementById('topnav');
    const app = document.getElementById('app');
    
    // Initial Setup
    setTimeout(() => {
        splash.classList.add('out');
        setTimeout(() => {
            splash.classList.add('hide');
            topnav.classList.remove('hide');
            app.classList.remove('hide');
            initDashboard();
            startTelemetry();
        }, 800);
    }, 2500);

    // Navigation
    const tabs = document.querySelectorAll('.tab');
    const views = document.querySelectorAll('.view');
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            const targetView = tab.getAttribute('data-v');
            views.forEach(v => {
                v.classList.remove('on');
                if (v.id === `v-${targetView}`) v.classList.add('on');
            });
            // Re-render specifics based on view
            if(targetView === 'dashboard') initDashboard();
            if(targetView === 'venues') renderVenues();
            if(targetView === 'crowds') renderCrowds();
            if(targetView === 'transit') renderTransit();
            if(targetView === 'sustain') renderSustainability();
        });
    });

    // Persona Switching
    let currentPersona = 'fan';
    const heroTitle = document.getElementById('heroTitle');
    const pBtns = document.querySelectorAll('.pbtn');
    pBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            pBtns.forEach(b => b.classList.remove('on'));
            btn.classList.add('on');
            currentPersona = btn.getAttribute('data-p');
            updatePersonaUI();
        });
    });

    function updatePersonaUI() {
        const titles = {
            'fan': 'Good Evening, Fan!',
            'org': 'Operational Command Center',
            'vol': 'Volunteer Assignment Desk'
        };
        heroTitle.textContent = titles[currentPersona];
        initDashboard(); // Refresh metrics based on persona
    }

    // Toggle Panels
    const togglePanel = (btnId, panelId) => {
        const btn = document.getElementById(btnId);
        const panel = document.getElementById(panelId);
        if(!btn || !panel) return;
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            panel.classList.toggle('hide');
        });
        document.addEventListener('click', (e) => {
            if (!panel.contains(e.target) && !btn.contains(e.target)) {
                panel.classList.add('hide');
            }
        });
    };

    togglePanel('langBtn', 'langDD');
    togglePanel('bellBtn', 'notifPanel');

    // Language Dropdown
    document.querySelectorAll('.lo').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.lo').forEach(b => b.classList.remove('on'));
            btn.classList.add('on');
            document.getElementById('langDD').classList.add('hide');
            addNotification('Language changed successfully.', 'info');
        });
    });

    // Chatbot
    const chatFab = document.getElementById('chatFab');
    const chatBox = document.getElementById('chatBox');
    const chatClose = document.getElementById('chatClose');
    const chatMsgs = document.getElementById('chatMsgs');
    const chatIn = document.getElementById('chatIn');
    const chatSend = document.getElementById('chatSend');
    const chatChips = document.getElementById('chatChips');

    chatFab.addEventListener('click', () => chatBox.classList.remove('hide'));
    chatClose.addEventListener('click', () => chatBox.classList.add('hide'));

    chatChips.addEventListener('click', (e) => {
        if(e.target.tagName === 'BUTTON') {
            sendChatMessage(e.target.getAttribute('data-q'));
        }
    });

    chatSend.addEventListener('click', () => {
        if(chatIn.value.trim()) {
            sendChatMessage(chatIn.value.trim());
            chatIn.value = '';
        }
    });

    chatIn.addEventListener('keypress', (e) => {
        if(e.key === 'Enter' && chatIn.value.trim()) {
            sendChatMessage(chatIn.value.trim());
            chatIn.value = '';
        }
    });

    function appendMessage(text, sender, jsonBlock = null) {
        const msgDiv = document.createElement('div');
        msgDiv.className = `msg ${sender}`;
        msgDiv.innerHTML = text;
        if(jsonBlock) {
            const jsonPre = document.createElement('pre');
            jsonPre.className = 'msg-json';
            jsonPre.textContent = JSON.stringify(jsonBlock, null, 2);
            msgDiv.appendChild(jsonPre);
        }
        chatMsgs.appendChild(msgDiv);
        chatMsgs.scrollTop = chatMsgs.scrollHeight;
    }

    function sendChatMessage(text) {
        appendMessage(text, 'user');
        setTimeout(() => {
            // Generate contextual response
            let responseText = "";
            let jsonPayload = null;

            if (text.toLowerCase().includes('route') || text.toLowerCase().includes('navigate')) {
                responseText = "I've calculated the optimal route avoiding congested areas. Gate C is currently experiencing heavy traffic, so I recommend proceeding via the West Concourse.";
                jsonPayload = {
                  "ui_action": "GUIDE_FAN",
                  "active_coordinates": { "lat": 40.8128, "lng": -74.0742, "zone": "West Concourse" },
                  "urgency_level": "LOW",
                  "widgets": [
                    {
                      "type": "navigation_stepper",
                      "title": "Route to Seat",
                      "data": { "steps": ["Head West 50m", "Take escalator to Level 2", "Arrive Section 114"] }
                    }
                  ],
                  "actionable_insight": "Proceed to the West Concourse to avoid delays at Gate C."
                };
            } else if (text.toLowerCase().includes('concession') || text.toLowerCase().includes('food')) {
                 responseText = "Concession Block B has a 22-minute wait time. I recommend Block D, which is only a 5-minute walk and currently has a 3-minute wait.";
                 jsonPayload = {
                  "ui_action": "RENDER_DASHBOARD",
                  "active_coordinates": { "lat": 40.8130, "lng": -74.0740, "zone": "Concession D" },
                  "urgency_level": "LOW",
                  "widgets": [
                    {
                      "type": "metric_card",
                      "title": "Concession D Wait Time",
                      "data": { "value": "3 mins", "trend": "down" }
                    }
                  ],
                  "actionable_insight": "Reroute to Concession Block D for fastest service."
                };
            } else if (text.toLowerCase().includes('transit') || text.toLowerCase().includes('train')) {
                 responseText = "The next NJ Transit train to Secaucus departs in 12 minutes. Track 1 is currently boarding.";
                 jsonPayload = {
                  "ui_action": "RENDER_DASHBOARD",
                  "active_coordinates": { "lat": 40.8120, "lng": -74.0750, "zone": "Transit Hub" },
                  "urgency_level": "MEDIUM",
                  "widgets": [
                    {
                      "type": "metric_card",
                      "title": "Next Departure",
                      "data": { "time": "12 mins", "platform": "Track 1" }
                    }
                  ],
                  "actionable_insight": "Proceed to Track 1. Boarding has commenced."
                };
            } else if (text.toLowerCase().includes('translate')) {
                 responseText = "Translation to Spanish: '¿Dónde está la Puerta B?'";
                 jsonPayload = {
                  "ui_action": "RENDER_DASHBOARD",
                  "active_coordinates": { "lat": 0, "lng": 0, "zone": "Global" },
                  "urgency_level": "LOW",
                  "widgets": [
                    {
                      "type": "translation_bubble",
                      "title": "Translation",
                      "data": { "original": "Where is Gate B?", "translated": "¿Dónde está la Puerta B?", "lang": "es" }
                    }
                  ],
                  "actionable_insight": "Audio pronunciation available on tap."
                };
            } else if (currentPersona === 'org') {
                responseText = "Anomaly detected: Waste receptacles at Level 2 North are nearing capacity. Grid strain nominal.";
                 jsonPayload = {
                  "ui_action": "ALERT_STAFF",
                  "active_coordinates": { "lat": 40.8135, "lng": -74.0730, "zone": "Level 2 North" },
                  "urgency_level": "MEDIUM",
                  "widgets": [
                    {
                      "type": "heat_map",
                      "title": "Waste Capacity",
                      "data": { "status": "85% Full", "trend": "critical" }
                    }
                  ],
                  "actionable_insight": "Dispatch sanitation team to Level 2 North immediately."
                };
            } else {
                responseText = "I am processing the latest telemetry streams from the venue. How can I assist your World Cup experience?";
                 jsonPayload = {
                  "ui_action": "RENDER_DASHBOARD",
                  "active_coordinates": { "lat": 40.8128, "lng": -74.0742, "zone": "MetLife Stadium" },
                  "urgency_level": "LOW",
                  "widgets": [],
                  "actionable_insight": "Monitoring stadium parameters..."
                };
            }

            appendMessage(responseText, 'ai', jsonPayload);
        }, 1000);
    }

    // Initial Chat Message
    setTimeout(() => {
        appendMessage("Welcome to PitchPulse AI. I am your World Cup 2026 Orchestrator. How can I optimize your experience today?", 'ai');
    }, 3000);


    // Dashboard Rendering
    function initDashboard() {
        renderMetrics();
        renderLiveFeed();
        renderZones();
        drawHeatmap();
    }

    function renderMetrics() {
        const metricsContainer = document.getElementById('metrics');
        let html = '';
        if(currentPersona === 'fan') {
            html = `
                <div class="mc"><div class="mc-icon"><i class="fas fa-users"></i></div><div class="mc-body"><div class="mc-label">Section Density</div><span class="mc-val">Moderate</span><div class="mc-sub">Section 114</div></div><div class="mc-trend up">Comfortable</div></div>
                <div class="mc"><div class="mc-icon og"><i class="fas fa-burger"></i></div><div class="mc-body"><div class="mc-label">Wait Time</div><span class="mc-val">12m</span><div class="mc-sub">Nearest Concession</div></div><div class="mc-trend dn">-3m</div></div>
                <div class="mc"><div class="mc-icon gn"><i class="fas fa-train"></i></div><div class="mc-body"><div class="mc-label">Transit</div><span class="mc-val">On Time</span><div class="mc-sub">NJ Transit</div></div><div class="mc-trend up">Clear</div></div>
                <div class="mc"><div class="mc-icon rd"><i class="fas fa-shield"></i></div><div class="mc-body"><div class="mc-label">Safety</div><span class="mc-val">Optimal</span><div class="mc-sub">All clear</div></div><div class="mc-trend up">99%</div></div>
            `;
        } else if (currentPersona === 'org') {
             html = `
                <div class="mc"><div class="mc-icon"><i class="fas fa-users"></i></div><div class="mc-body"><div class="mc-label">Total Attendance</div><span class="mc-val">78,432</span><div class="mc-sub">/ 82,500</div></div><div class="mc-trend up">95% Cap</div></div>
                <div class="mc"><div class="mc-icon og"><i class="fas fa-fire"></i></div><div class="mc-body"><div class="mc-label">Choke Points</div><span class="mc-val">3 Active</span><div class="mc-sub">Gates B, C</div></div><div class="mc-trend dn">Warning</div></div>
                <div class="mc"><div class="mc-icon gn"><i class="fas fa-bolt"></i></div><div class="mc-body"><div class="mc-label">Grid Load</div><span class="mc-val">68%</span><div class="mc-sub">HVAC Optimized</div></div><div class="mc-trend up">Stable</div></div>
                <div class="mc"><div class="mc-icon rd"><i class="fas fa-trash"></i></div><div class="mc-body"><div class="mc-label">Waste Cap</div><span class="mc-val">72%</span><div class="mc-sub">Lvl 2 critical</div></div><div class="mc-trend dn">Action Reqd</div></div>
            `;
        } else {
             html = `
                <div class="mc"><div class="mc-icon"><i class="fas fa-clipboard-check"></i></div><div class="mc-body"><div class="mc-label">Active Tasks</div><span class="mc-val">4</span><div class="mc-sub">In queue</div></div><div class="mc-trend up">Normal</div></div>
                <div class="mc"><div class="mc-icon og"><i class="fas fa-map-pin"></i></div><div class="mc-body"><div class="mc-label">Current Zone</div><span class="mc-val">Gate C</span><div class="mc-sub">Assigned</div></div><div class="mc-trend dn">Busy</div></div>
                <div class="mc"><div class="mc-icon gn"><i class="fas fa-question-circle"></i></div><div class="mc-body"><div class="mc-label">FAQ Assist</div><span class="mc-val">12</span><div class="mc-sub">Resolved today</div></div><div class="mc-trend up">High</div></div>
                <div class="mc"><div class="mc-icon rd"><i class="fas fa-user-injured"></i></div><div class="mc-body"><div class="mc-label">Medical</div><span class="mc-val">0</span><div class="mc-sub">Incidents near you</div></div><div class="mc-trend up">Clear</div></div>
            `;
        }
        metricsContainer.innerHTML = html;
    }

    // Telemetry Simulation
    let feedItems = [
        { msg: "Gate A flow rate normalized.", type: "success", icon: "fa-check" },
        { msg: "Surge pricing in effect for rideshares (Zone 3).", type: "warn", icon: "fa-car" },
        { msg: "Medical request cleared at Section 104.", type: "success", icon: "fa-kit-medical" },
        { msg: "Concession Block B wait time: 22 mins.", type: "warn", icon: "fa-burger" },
        { msg: "Lost item reported: Blue backpack, Sec 200.", type: "info", icon: "fa-search" }
    ];

    function renderLiveFeed() {
        const feed = document.getElementById('liveFeed');
        if(!feed) return;
        feed.innerHTML = feedItems.map(item => `
            <div class="feed-item">
                <div class="fi-icon ${item.type}"><i class="fas ${item.icon}"></i></div>
                <div><p><b>UPDATE:</b> ${item.msg}</p><small>Just now</small></div>
            </div>
        `).join('');
    }

    function renderZones() {
        const zoneList = document.getElementById('zoneList');
        if(!zoneList) return;
        zoneList.innerHTML = `
            <div class="zone-item"><span class="zi-name">Gate A (Main)</span><span class="zi-status ok">Flowing</span></div>
            <div class="zone-item"><span class="zi-name">Gate C (South)</span><span class="zi-status full">Heavy</span></div>
            <div class="zone-item"><span class="zi-name">Concourse L1</span><span class="zi-status busy">Moderate</span></div>
            <div class="zone-item"><span class="zi-name">Fan Zone</span><span class="zi-status full">Capacity</span></div>
        `;
    }

    function addNotification(msg, type='info') {
        const list = document.getElementById('notifList');
        const badge = document.querySelector('.badge');
        if(!list) return;
        const div = document.createElement('div');
        div.className = 'notif-item';
        let icon = 'fa-info-circle';
        if(type==='warn') icon='fa-exclamation-triangle';
        if(type==='danger') icon='fa-xmark-circle';
        if(type==='success') icon='fa-check-circle';
        
        div.innerHTML = `<div class="ni-icon ${type}"><i class="fas ${icon}"></i></div>
                         <div><p>${msg}</p><small>Just now</small></div>`;
        list.prepend(div);
        
        let count = parseInt(badge.textContent) || 0;
        badge.textContent = count + 1;
    }

    document.getElementById('notifClear')?.addEventListener('click', () => {
        document.getElementById('notifList').innerHTML = '';
        document.querySelector('.badge').textContent = '0';
    });

    function startTelemetry() {
        setInterval(() => {
            if(Math.random() > 0.7) {
                const alerts = [
                    {m: "Density spike detected at Restroom North.", t: "warn", i:"fa-users"},
                    {m: "HVAC cooling increased in South Stand.", t: "info", i:"fa-fan"},
                    {m: "NJ Transit train arriving at Secaucus.", t: "success", i:"fa-train"},
                    {m: "Minor choke point forming at Concession D.", t: "warn", i:"fa-utensils"}
                ];
                const alt = alerts[Math.floor(Math.random() * alerts.length)];
                
                feedItems.unshift({msg: alt.m, type: alt.t, icon: alt.i});
                if(feedItems.length > 10) feedItems.pop();
                renderLiveFeed();
                
                if(alt.t === 'warn' || alt.t === 'danger') {
                    addNotification(alt.m, alt.t);
                }
            }
        }, 5000);
    }

    // Heatmap Simulation
    function drawHeatmap() {
        const canvas = document.getElementById('heatCanvas');
        if(!canvas) return;
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0,0, canvas.width, canvas.height);
        
        // Draw stadium shape
        ctx.beginPath();
        ctx.ellipse(canvas.width/2, canvas.height/2, 250, 150, 0, 0, 2 * Math.PI);
        ctx.strokeStyle = 'rgba(99,102,241,0.5)';
        ctx.lineWidth = 4;
        ctx.stroke();
        
        // Draw points
        for(let i=0; i<100; i++) {
            const x = (canvas.width/2 - 200) + Math.random() * 400;
            const y = (canvas.height/2 - 120) + Math.random() * 240;
            const intensity = Math.random();
            let color = 'rgba(34, 197, 94, 0.6)'; // low
            if(intensity > 0.6) color = 'rgba(234, 179, 8, 0.6)'; // med
            if(intensity > 0.8) color = 'rgba(249, 115, 22, 0.6)'; // high
            if(intensity > 0.95) color = 'rgba(239, 68, 68, 0.8)'; // crit
            
            ctx.beginPath();
            ctx.arc(x, y, 10 + Math.random()*15, 0, 2*Math.PI);
            ctx.fillStyle = color;
            ctx.filter = 'blur(5px)';
            ctx.fill();
        }
        ctx.filter = 'none';
    }

    // View specific renders
    function renderVenues() {
        const grid = document.getElementById('venuesGrid');
        if(grid.children.length > 0) return;
        const venues = [
            {n:"MetLife Stadium", c:"NY/NJ, USA", cap:"82,500", fl:"🇺🇸"},
            {n:"Estadio Azteca", c:"Mexico City, MX", cap:"83,264", fl:"🇲🇽"},
            {n:"BC Place", c:"Vancouver, CA", cap:"54,500", fl:"🇨🇦"},
            {n:"SoFi Stadium", c:"Los Angeles, USA", cap:"70,240", fl:"🇺🇸"},
            {n:"AT&T Stadium", c:"Dallas, USA", cap:"80,000", fl:"🇺🇸"},
            {n:"BMO Field", c:"Toronto, CA", cap:"30,000", fl:"🇨🇦"}
        ];
        grid.innerHTML = venues.map(v => `
            <div class="vc">
                <div class="vc-img" style="background-image: linear-gradient(rgba(0,0,0,0.2), rgba(0,0,0,0.8)), url('assets/stadium_hero.png')">
                    <span class="vc-country">${v.fl}</span>
                </div>
                <div class="vc-body">
                    <h3>${v.n}</h3>
                    <p>${v.c}</p>
                    <div class="vc-stats">
                        <span class="vc-stat"><i class="fas fa-users"></i> ${v.cap} cap</span>
                        <span class="vc-stat"><i class="fas fa-bolt"></i> Smart Grid</span>
                    </div>
                </div>
            </div>
        `).join('');
    }

    function renderCrowds() {
        document.getElementById('crowdZones').innerHTML = `
            <div class="cz-card"><h4>Gate A (North)</h4><div class="cz-bar"><div class="cz-bar-fill" style="width:45%; background:var(--green)"></div></div><small>Comfortable</small></div>
            <div class="cz-card"><h4>Gate C (South)</h4><div class="cz-bar"><div class="cz-bar-fill" style="width:85%; background:var(--orange)"></div></div><small>Heavy Traffic</small></div>
            <div class="cz-card"><h4>Concourse L1</h4><div class="cz-bar"><div class="cz-bar-fill" style="width:92%; background:var(--red)"></div></div><small>Critical</small></div>
            <div class="cz-card"><h4>Fan Zone</h4><div class="cz-bar"><div class="cz-bar-fill" style="width:60%; background:var(--acc2)"></div></div><small>Moderate</small></div>
        `;
        document.getElementById('chokeList').innerHTML = `
            <div class="choke-item"><h4>Gate C Entry</h4><p>Wait times exceeding 15 minutes. Deploying secondary scanners.</p></div>
            <div class="choke-item"><h4>Concourse L1</h4><p>High density. Rerouting incoming fans to L2 stairs.</p></div>
        `;
        document.getElementById('predList').innerHTML = `
            <div class="pred-item"><h4>Post-Match Surge</h4><p>Predicting massive exit volume via Transit Hub in 25 mins.</p></div>
            <div class="pred-item"><h4>Concession Drop</h4><p>Predicting 60% drop in food queues within 10 mins.</p></div>
        `;
    }

    function renderTransit() {
        document.getElementById('transitCards').innerHTML = `
            <div class="tr-card"><h3><i class="fas fa-train"></i> Subways</h3><span class="tr-status ontime">On Time</span><p>All lines operating normally.</p></div>
            <div class="tr-card"><h3><i class="fas fa-car"></i> Rideshare</h3><span class="tr-status surge">Surge x1.5</span><p>High demand at Zone B pickup.</p></div>
            <div class="tr-card"><h3><i class="fas fa-bus"></i> Shuttles</h3><span class="tr-status delayed">Delayed</span><p>Traffic near lot 4.</p></div>
        `;
        document.getElementById('transitTL').innerHTML = `
            <div class="tl-item"><span class="tl-time">22:30</span><span class="tl-line">NJT</span><span class="tl-dest">Secaucus Junction</span><span class="tl-status" style="background:rgba(16,185,129,0.15);color:var(--green)">Boarding</span></div>
            <div class="tl-item"><span class="tl-time">22:45</span><span class="tl-line">NJT</span><span class="tl-dest">Secaucus Junction</span><span class="tl-status" style="background:rgba(255,255,255,0.1)">Scheduled</span></div>
            <div class="tl-item"><span class="tl-time">22:50</span><span class="tl-line">SHTL</span><span class="tl-dest">Remote Lot A</span><span class="tl-status" style="background:rgba(239,68,68,0.15);color:var(--red)">Delayed 5m</span></div>
        `;
    }

    function renderSustainability() {
        document.getElementById('sustainMetrics').innerHTML = `
            <div class="sus-card"><i class="fas fa-leaf" style="color:var(--green)"></i><h4>Carbon Offset</h4><div class="sus-val">84%</div></div>
            <div class="sus-card"><i class="fas fa-bolt" style="color:var(--acc2)"></i><h4>Grid Draw</h4><div class="sus-val">2.4 MW</div></div>
            <div class="sus-card"><i class="fas fa-recycle" style="color:var(--orange)"></i><h4>Waste Recycled</h4><div class="sus-val">68%</div></div>
            <div class="sus-card"><i class="fas fa-droplet" style="color:var(--acc)"></i><h4>Water Saved</h4><div class="sus-val">12k L</div></div>
        `;
    }
});
