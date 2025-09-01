class WaveWeaver {
    constructor(data) {
        this.data = JSON.parse(JSON.stringify(data)); // Deep copy of data
        this.name = 'Wave Weaver';
        this.description = 'Discover patterns and weave new insights from your data';
        this.icon = 'weaver-icon.svg';
        this.container = null;
        this.gameContainer = null;
        this.selectedColumns = [];
        this.patterns = [];
        this.personality = [
            "Welcome to the Wave Weaver! Let's discover the patterns in your data.",
            "Choose columns to analyze for patterns.",
            "Watch as patterns emerge from the waves of data.",
            "Great work! Let's create new insights from these patterns.",
            "Pattern weaving complete! New insights have been created!"
        ];
    }

    async play() {
        return new Promise((resolve) => {
            // Reset state
            this.selectedColumns = [];
            this.patterns = [];
            
            this.createGameInterface();
            this.showIntro(() => this.selectColumns(resolve));
        });
    }

    createGameInterface() {
        // Remove any existing overlays
        document.querySelectorAll('.weaver-game-overlay').forEach(el => el.remove());
        
        const overlay = document.createElement('div');
        overlay.className = 'weaver-game-overlay';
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
        gameContainer.className = 'game-container weaver-game';
        gameContainer.style.maxWidth = '800px';
        gameContainer.style.width = '95vw';
        gameContainer.style.maxHeight = '90vh';
        gameContainer.style.overflowY = 'auto';
        gameContainer.innerHTML = `
            <div class="game-header" style="text-align:center;">
                <h2 style="font-family:'Orbitron',sans-serif;font-size:2rem;color:#18ffff;letter-spacing:1px;">Wave Weaver</h2>
                <div class="weaver-message" style="margin: 1rem 0; font-family: 'Pacifico', cursive; color: #18ffff; font-size: 1.2rem;"></div>
            </div>
            <div class="weaver-content"></div>
        `;
        overlay.appendChild(gameContainer);
        document.body.appendChild(overlay);
        this.container = overlay;
        this.gameContainer = gameContainer;
    }

    showIntro(next) {
        this.setMessage(0);
        setTimeout(next, 1200);
    }

    setMessage(idx) {
        const msg = this.personality[idx] || '';
        const el = this.gameContainer.querySelector('.weaver-message');
        if (el) el.textContent = `🌊 ${msg}`;
    }

    selectColumns(resolve) {
        this.setMessage(1);
        const content = this.gameContainer.querySelector('.weaver-content');
        const columns = Object.keys(this.data[0] || {});
        
        content.innerHTML = `
            <div style="margin-bottom:1.2rem;text-align:center;font-size:1.1rem;color:#fff;font-family:'Roboto',sans-serif;">
                <span style="color:#18ffff;font-size:1.3rem;">🌊 Select columns to analyze for patterns</span><br>
                <span style="font-size:1rem;">Choose 2-3 columns to weave together:</span>
            </div>
            <div class="column-selection" style="display:flex;flex-wrap:wrap;gap:1rem;justify-content:center;margin-bottom:2rem;">
                ${columns.map(col => `
                    <div class="column-card" style="background:rgba(24,255,255,0.1);padding:1rem;border-radius:12px;cursor:pointer;transition:all 0.3s;"
                         data-column="${col}">
                        <div style="color:#18ffff;font-weight:bold;">${col}</div>
                        <div style="color:#fff;font-size:0.9rem;margin-top:0.5rem;">
                            ${this.getColumnType(col)}
                        </div>
                    </div>
                `).join('')}
            </div>
            <div style="display:flex;justify-content:center;gap:1.5rem;">
                <button class="analyze-btn" style="background:#18ffff;color:#121212;padding:0.7rem 1.5rem;border-radius:20px;border:none;font-size:1rem;box-shadow:0 2px 8px #18ffff44;transition:background 0.2s;">Analyze Patterns</button>
            </div>
        `;

        // Add click handlers for column selection
        content.querySelectorAll('.column-card').forEach(card => {
            card.onclick = () => {
                const col = card.dataset.column;
                if (card.classList.contains('selected')) {
                    card.classList.remove('selected');
                    card.style.background = 'rgba(24,255,255,0.1)';
                    this.selectedColumns = this.selectedColumns.filter(c => c !== col);
                } else if (this.selectedColumns.length < 3) {
                    card.classList.add('selected');
                    card.style.background = 'rgba(24,255,255,0.3)';
                    this.selectedColumns.push(col);
                }
            };
        });

        // Add analyze button handler
        content.querySelector('.analyze-btn').onclick = () => {
            if (this.selectedColumns.length >= 2) {
                this.analyzePatterns(resolve);
            } else {
                this.setMessage(1);
            }
        };
    }

    getColumnType(column) {
        const sample = this.data[0][column];
        if (!isNaN(Number(sample))) return 'Number';
        if (!isNaN(Date.parse(sample))) return 'Date';
        return 'Text';
    }

    analyzePatterns(resolve) {
        this.setMessage(2);
        const content = this.gameContainer.querySelector('.weaver-content');
        
        // Analyze patterns between selected columns
        this.patterns = this.findPatterns();
        
        content.innerHTML = `
            <div style="margin-bottom:1.2rem;text-align:center;font-size:1.1rem;color:#fff;font-family:'Roboto',sans-serif;">
                <span style="color:#18ffff;font-size:1.3rem;">🌊 Patterns Discovered!</span>
            </div>
            <div class="patterns-container" style="display:flex;flex-direction:column;gap:1.5rem;margin-bottom:2rem;">
                ${this.patterns.map((pattern, idx) => `
                    <div class="pattern-card" style="background:rgba(24,255,255,0.1);padding:1.5rem;border-radius:12px;">
                        <div style="color:#18ffff;font-weight:bold;margin-bottom:0.5rem;">Pattern ${idx + 1}</div>
                        <div style="color:#fff;margin-bottom:1rem;">${pattern.description}</div>
                        <div style="display:flex;gap:1rem;">
                            <button class="apply-pattern-btn" data-pattern="${idx}" 
                                    style="background:#18ffff;color:#121212;padding:0.5rem 1rem;border-radius:20px;border:none;font-size:0.9rem;">
                                Apply Pattern
                            </button>
                            <button class="preview-pattern-btn" data-pattern="${idx}"
                                    style="background:transparent;color:#18ffff;padding:0.5rem 1rem;border-radius:20px;border:1px solid #18ffff;font-size:0.9rem;">
                                Preview
                            </button>
                        </div>
                    </div>
                `).join('')}
            </div>
            <div style="display:flex;justify-content:center;gap:1.5rem;">
                <button class="complete-btn" style="background:#18ffff;color:#121212;padding:0.7rem 1.5rem;border-radius:20px;border:none;font-size:1rem;box-shadow:0 2px 8px #18ffff44;transition:background 0.2s;">Complete</button>
            </div>
        `;

        // Add handlers for pattern buttons
        content.querySelectorAll('.apply-pattern-btn').forEach(btn => {
            btn.onclick = () => this.applyPattern(parseInt(btn.dataset.pattern));
        });

        content.querySelectorAll('.preview-pattern-btn').forEach(btn => {
            btn.onclick = () => this.previewPattern(parseInt(btn.dataset.pattern));
        });

        content.querySelector('.complete-btn').onclick = () => {
            this.showComplete(resolve);
        };
    }

    findPatterns() {
        const patterns = [];
        const cols = this.selectedColumns;
        
        // Check for numerical patterns
        if (cols.every(col => this.getColumnType(col) === 'Number')) {
            // Look for correlations
            const correlation = this.calculateCorrelation(cols[0], cols[1]);
            if (Math.abs(correlation) > 0.7) {
                patterns.push({
                    type: 'correlation',
                    description: `Strong ${correlation > 0 ? 'positive' : 'negative'} correlation (${correlation.toFixed(2)}) between ${cols[0]} and ${cols[1]}`,
                    apply: () => this.createCorrelationColumn(cols[0], cols[1])
                });
            }

            // Look for ratios
            patterns.push({
                type: 'ratio',
                description: `Ratio between ${cols[0]} and ${cols[1]}`,
                apply: () => this.createRatioColumn(cols[0], cols[1])
            });
        }

        // Check for date patterns
        if (cols.some(col => this.getColumnType(col) === 'Date')) {
            const dateCol = cols.find(col => this.getColumnType(col) === 'Date');
            const otherCol = cols.find(col => this.getColumnType(col) !== 'Date');
            
            if (otherCol) {
                patterns.push({
                    type: 'time_series',
                    description: `Time-based analysis of ${otherCol} by ${dateCol}`,
                    apply: () => this.createTimeSeriesColumn(dateCol, otherCol)
                });
            }
        }

        // Check for text patterns
        if (cols.every(col => this.getColumnType(col) === 'Text')) {
            patterns.push({
                type: 'text_combination',
                description: `Combine ${cols[0]} and ${cols[1]} into a new field`,
                apply: () => this.createCombinedTextColumn(cols[0], cols[1])
            });
        }

        return patterns;
    }

    calculateCorrelation(col1, col2) {
        const values1 = this.data.map(row => Number(row[col1]));
        const values2 = this.data.map(row => Number(row[col2]));
        
        const mean1 = values1.reduce((a, b) => a + b) / values1.length;
        const mean2 = values2.reduce((a, b) => a + b) / values2.length;
        
        const variance1 = values1.reduce((a, b) => a + Math.pow(b - mean1, 2), 0);
        const variance2 = values2.reduce((a, b) => a + Math.pow(b - mean2, 2), 0);
        
        const covariance = values1.reduce((a, b, i) => a + (b - mean1) * (values2[i] - mean2), 0);
        
        return covariance / Math.sqrt(variance1 * variance2);
    }

    createCorrelationColumn(col1, col2) {
        const newCol = `${col1}_${col2}_correlation`;
        this.data.forEach(row => {
            row[newCol] = this.calculateCorrelation(col1, col2);
        });
        return newCol;
    }

    createRatioColumn(col1, col2) {
        const newCol = `${col1}_${col2}_ratio`;
        this.data.forEach(row => {
            const val1 = Number(row[col1]);
            const val2 = Number(row[col2]);
            row[newCol] = val2 !== 0 ? val1 / val2 : null;
        });
        return newCol;
    }

    createTimeSeriesColumn(dateCol, valueCol) {
        const newCol = `${valueCol}_by_${dateCol}`;
        const sortedData = [...this.data].sort((a, b) => 
            new Date(a[dateCol]) - new Date(b[dateCol])
        );
        
        // Calculate moving average
        const window = 3;
        sortedData.forEach((row, i) => {
            const start = Math.max(0, i - Math.floor(window / 2));
            const end = Math.min(sortedData.length, i + Math.floor(window / 2) + 1);
            const values = sortedData.slice(start, end).map(r => Number(r[valueCol]));
            row[newCol] = values.reduce((a, b) => a + b) / values.length;
        });
        
        return newCol;
    }

    createCombinedTextColumn(col1, col2) {
        const newCol = `${col1}_${col2}_combined`;
        this.data.forEach(row => {
            row[newCol] = `${row[col1]} - ${row[col2]}`;
        });
        return newCol;
    }

    applyPattern(patternIndex) {
        const pattern = this.patterns[patternIndex];
        if (pattern && pattern.apply) {
            const newCol = pattern.apply();
            this.setMessage(3);
            
            // Show success message
            const content = this.gameContainer.querySelector('.weaver-content');
            const patternCard = content.querySelector(`[data-pattern="${patternIndex}"]`).closest('.pattern-card');
            
            // Create a new div for the success message instead of modifying innerHTML
            const successDiv = document.createElement('div');
            successDiv.style.color = '#18ffff';
            successDiv.style.marginTop = '1rem';
            successDiv.style.fontSize = '0.9rem';
            successDiv.textContent = `✓ Created new column: ${newCol}`;
            
            patternCard.appendChild(successDiv);
            patternCard.style.background = 'rgba(24,255,255,0.2)';
        }
    }

    previewPattern(patternIndex) {
        const pattern = this.patterns[patternIndex];
        if (pattern && pattern.apply) {
            // Create a temporary copy of the data for preview
            const tempData = JSON.parse(JSON.stringify(this.data));
            const newCol = pattern.apply.call({ data: tempData });
            const preview = tempData.slice(0, 5).map(row => row[newCol]);
            
            const content = this.gameContainer.querySelector('.weaver-content');
            const patternCard = content.querySelector(`[data-pattern="${patternIndex}"]`).closest('.pattern-card');
            
            // Show preview modal
            const modal = document.createElement('div');
            modal.style.position = 'fixed';
            modal.style.top = '50%';
            modal.style.left = '50%';
            modal.style.transform = 'translate(-50%, -50%)';
            modal.style.background = 'rgba(10, 20, 40, 0.95)';
            modal.style.padding = '2rem';
            modal.style.borderRadius = '12px';
            modal.style.boxShadow = '0 4px 20px rgba(24,255,255,0.2)';
            modal.style.zIndex = '10000';
            
            modal.innerHTML = `
                <div style="color:#18ffff;font-weight:bold;margin-bottom:1rem;">Preview: ${newCol}</div>
                <div style="color:#fff;margin-bottom:1rem;">
                    ${preview.map(val => `<div>${val}</div>`).join('')}
                </div>
                <button style="background:#18ffff;color:#121212;padding:0.5rem 1rem;border-radius:20px;border:none;font-size:0.9rem;">Close</button>
            `;
            
            const closeButton = modal.querySelector('button');
            closeButton.onclick = () => {
                modal.remove();
            };
            
            document.body.appendChild(modal);
        }
    }

    showComplete(resolve) {
        this.setMessage(4);
        const content = this.gameContainer.querySelector('.weaver-content');
        content.innerHTML = `
            <div class="game-complete" style="text-align:center;">
                <h2 style="color:#18ffff;">Pattern Weaving Complete!</h2>
                <p style="color:#fff;">New insights have been added to your data!</p>
                <button class="complete-button" style="margin-top:1.5rem;background:#18ffff;color:#121212;padding:0.7rem 1.5rem;border-radius:20px;border:none;font-size:1rem;">Finish</button>
            </div>
        `;
        
        const completeButton = content.querySelector('.complete-button');
        completeButton.onclick = () => {
            // Clean up
            this.container.remove();
            this.container = null;
            this.gameContainer = null;
            this.selectedColumns = [];
            this.patterns = [];
            
            resolve(this.data);
        };
    }
} 