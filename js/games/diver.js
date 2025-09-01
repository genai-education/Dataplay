class DataDiver {
    constructor(data) {
        this.data = data;
        this.name = 'Data Diver';
        this.description = 'Clean and validate your data entries in this submarine exploration game';
        this.icon = 'diver-icon.svg';
        this.issues = [];
        this.waveSize = 4;
        this.combo = 0;
        this.score = 0;
        this.currentWave = 0;
        this.container = null;
        this.captainMessages = [
            "Welcome aboard! Ready to dive into your data?",
            "Let's tackle a wave of issues!",
            "Great streak! Keep it up!",
            "Bonus round! Spot the outlier!",
            "Dive complete! Well done, crew!"
        ];
    }

    async play() {
        return new Promise((resolve) => {
            this.analyzeData();
            this.createGameInterface();
            this.startDive(resolve);
        });
    }

    analyzeData() {
        this.issues = [];
        this.data.forEach((row, rowIndex) => {
            Object.entries(row).forEach(([key, value]) => {
                if (value === '' || value === null || value === undefined) {
                    this.issues.push({ type: 'empty', row: rowIndex, column: key, value: value });
                } else if (key.toLowerCase().includes('email') && !this.isValidEmail(value)) {
                    this.issues.push({ type: 'invalid_email', row: rowIndex, column: key, value: value });
                } else if (key.toLowerCase().includes('phone') && !this.isValidPhone(value)) {
                    this.issues.push({ type: 'invalid_phone', row: rowIndex, column: key, value: value });
                } else if (key.toLowerCase().includes('date') && !this.isValidDate(value)) {
                    this.issues.push({ type: 'invalid_date', row: rowIndex, column: key, value: value });
                }
            });
        });
    }

    isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }
    isValidPhone(phone) {
        return /^[\d\s\-\(\)+]{10,}$/.test(phone);
    }
    isValidDate(date) {
        return !isNaN(Date.parse(date));
    }

    createGameInterface() {
        document.querySelectorAll('.diver-game-overlay').forEach(el => el.remove());
        const overlay = document.createElement('div');
        overlay.className = 'diver-game-overlay';
        overlay.style.position = 'fixed';
        overlay.style.top = '0';
        overlay.style.left = '0';
        overlay.style.width = '100vw';
        overlay.style.height = '100vh';
        overlay.style.background = 'rgba(10, 20, 40, 0.92)';
        overlay.style.zIndex = '9999';
        overlay.style.display = 'flex';
        overlay.style.alignItems = 'center';
        overlay.style.justifyContent = 'center';

        const gameContainer = document.createElement('div');
        gameContainer.className = 'game-container diver-game';
        gameContainer.style.maxWidth = '700px';
        gameContainer.style.width = '95vw';
        gameContainer.style.maxHeight = '90vh';
        gameContainer.style.overflowY = 'auto';
        gameContainer.innerHTML = `
            <div class="game-header">
                <h2>Data Diver</h2>
                <div class="captain-message" style="margin: 1rem 0; font-family: 'Pacifico', cursive; color: #00e5ff; font-size: 1.2rem;"></div>
            </div>
            <div class="dive-progress" style="margin-bottom: 1rem;">
                <div class="dive-bar-bg" style="background:#1a237e; border-radius:8px; height:12px; width:100%;">
                    <div class="dive-bar-fill" style="background:#00e5ff; height:12px; border-radius:8px; width:0%; transition:width 0.5s;"></div>
                </div>
                <div class="dive-progress-label" style="text-align:right; color:#18ffff; font-size:0.9rem; margin-top:2px;"></div>
            </div>
            <div class="combo-score" style="text-align:center; color:#ff7043; font-size:1.1rem; margin-bottom:1rem;"></div>
            <div class="submarine" style="margin: 0 auto 1.5rem auto; width: 120px; height: 60px; position:relative;">
                <img src="assets/images/diver-icon.svg" alt="Submarine" style="width:100%; height:100%; filter: drop-shadow(0 0 12px #00e5ff);">
            </div>
            <div class="dive-issue-area"></div>
        `;
        overlay.appendChild(gameContainer);
        document.body.appendChild(overlay);
        this.container = overlay;
        this.gameContainer = gameContainer;
    }

    startDive(resolve) {
        this.combo = 0;
        this.score = 0;
        this.currentWave = 0;
        this.showCaptainMessage(0);
        setTimeout(() => {
            this.showCaptainMessage(1);
            this.animateDive(() => {
                if (this.issues.length > 0) {
                    this.showWave(resolve);
                } else {
                    this.showCaptainMessage(4);
                    setTimeout(() => this.completeGame(resolve), 1200);
                }
            });
        }, 1200);
    }

    animateDive(callback) {
        const fill = this.gameContainer.querySelector('.dive-bar-fill');
        const label = this.gameContainer.querySelector('.dive-progress-label');
        let percent = 0;
        label.textContent = 'Diving...';
        const interval = setInterval(() => {
            percent += 10;
            fill.style.width = percent + '%';
            if (percent >= 100) {
                clearInterval(interval);
                label.textContent = 'Dive complete!';
                setTimeout(callback, 600);
            }
        }, 80);
    }

    showCaptainMessage(idx) {
        const msg = this.captainMessages[idx] || '';
        const el = this.gameContainer.querySelector('.captain-message');
        if (el) el.textContent = `🧑‍✈️ Captain: ${msg}`;
    }

    showWave(resolve) {
        if (this.issues.length === 0) {
            this.showCaptainMessage(4);
            setTimeout(() => this.completeGame(resolve), 1200);
            return;
        }
        const area = this.gameContainer.querySelector('.dive-issue-area');
        const comboEl = this.gameContainer.querySelector('.combo-score');
        comboEl.textContent = `Combo: ${this.combo} | Score: ${this.score}`;
        const wave = this.issues.slice(0, this.waveSize);
        area.innerHTML = '<div style="display:flex;flex-wrap:wrap;gap:1rem;justify-content:center;">' +
            wave.map((issue, idx) => `
                <div class="issue-card" style="background:rgba(0,229,255,0.08); border-radius:12px; padding:1.2rem; width:220px; box-shadow:0 2px 12px #00e5ff22;">
                    <h3 style="color:#00e5ff;">Discovery!</h3>
                    <p><b>Row:</b> ${issue.row + 1}</p>
                    <p><b>Column:</b> ${issue.column}</p>
                    <p><b>Value:</b> ${issue.value === '' ? 'Empty' : issue.value}</p>
                    <p><b>Type:</b> ${this.issueTypeToText(issue.type)}</p>
                    <input type="text" class="fix-input" data-idx="${idx}" placeholder="Fix or edit..." value="${issue.value ? issue.value : ''}" style="width:100%;padding:0.7rem;margin-top:0.5rem;border-radius:6px;border:1.5px solid #00e5ff;background:rgba(0,229,255,0.05);color:#fff;">
                    <div style="margin-top:0.7rem;display:flex;gap:0.5rem;justify-content:center;">
                        <button class="control-button fix-btn" data-idx="${idx}" style="background:#00e5ff;color:#121212;">Fix</button>
                        <button class="control-button skip-btn" data-idx="${idx}" style="background:#ff7043;color:#fff;">Skip</button>
                        <button class="control-button flag-btn" data-idx="${idx}" style="background:#fff;color:#00e5ff;">Flag</button>
                    </div>
                </div>
            `).join('') + '</div>';
        // Add listeners
        area.querySelectorAll('.fix-btn').forEach(btn => {
            btn.onclick = () => {
                const idx = parseInt(btn.getAttribute('data-idx'));
                const input = area.querySelector(`.fix-input[data-idx='${idx}']`);
                const newValue = input.value.trim();
                if (newValue !== '') {
                    this.data[this.issues[idx].row][this.issues[idx].column] = newValue;
                    this.issues.splice(idx, 1);
                    this.combo++;
                    this.score += 10 * this.combo;
                    this.showWave(resolve);
                }
            };
        });
        area.querySelectorAll('.skip-btn').forEach(btn => {
            btn.onclick = () => {
                this.combo = 0;
                const idx = parseInt(btn.getAttribute('data-idx'));
                this.issues.splice(idx, 1);
                this.showWave(resolve);
            };
        });
        area.querySelectorAll('.flag-btn').forEach(btn => {
            btn.onclick = () => {
                this.combo = 0;
                const idx = parseInt(btn.getAttribute('data-idx'));
                // Optionally, mark as flagged for review (not implemented)
                this.issues.splice(idx, 1);
                this.showWave(resolve);
            };
        });
    }

    issueTypeToText(type) {
        switch (type) {
            case 'empty': return 'Empty Value';
            case 'invalid_email': return 'Invalid Email';
            case 'invalid_phone': return 'Invalid Phone';
            case 'invalid_date': return 'Invalid Date';
            default: return 'Unknown';
        }
    }
    suggestFix(type) {
        switch (type) {
            case 'empty': return 'Fill in the missing value.';
            case 'invalid_email': return 'Enter a valid email address.';
            case 'invalid_phone': return 'Enter a valid phone number.';
            case 'invalid_date': return 'Enter a valid date.';
            default: return 'Fix the value.';
        }
    }
    completeGame(resolve) {
        this.gameContainer.querySelector('.dive-issue-area').innerHTML = `
            <div class="game-complete" style="text-align:center;">
                <h2 style="color:#00e5ff;">Data Cleaning Complete!</h2>
                <p style="color:#fff;">All issues have been addressed. Your data is now clean!</p>
                <div style="font-size:1.2rem;color:#ff7043;margin:1rem 0;">Final Score: ${this.score}</div>
                <button class="complete-button" style="margin-top:1.5rem;">Finish</button>
            </div>
        `;
        this.showCaptainMessage(4);
        this.gameContainer.querySelector('.complete-button').onclick = () => {
            this.container.remove();
            resolve(this.data);
        };
    }
} 