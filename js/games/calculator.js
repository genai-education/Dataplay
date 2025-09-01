class CurrentCalculator {
    constructor(data) {
        this.data = data;
        this.name = 'Current Calculator';
        this.description = 'Transform your data with AI-suggested calculations';
        this.icon = 'calculator-icon.svg';
        this.container = null;
        this.selectedColumns = [];
        this.suggestions = [];
        this.personality = [
            "Welcome to the Current Calculator! Let's transform your data with mathematical magic.",
            "Choose numerical columns to calculate with.",
            "Watch as AI suggests powerful calculations.",
            "Great work! Let's apply these calculations to your data.",
            "Calculations complete! New insights have been created!"
        ];
    }

    async play() {
        return new Promise((resolve) => {
            this.createGameInterface();
            this.showIntro(() => this.selectColumns(resolve));
        });
    }

    createGameInterface() {
        document.querySelectorAll('.calculator-game-overlay').forEach(el => el.remove());
        const overlay = document.createElement('div');
        overlay.className = 'calculator-game-overlay';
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
        gameContainer.className = 'game-container calculator-game';
        gameContainer.style.maxWidth = '800px';
        gameContainer.style.width = '95vw';
        gameContainer.style.maxHeight = '90vh';
        gameContainer.style.overflowY = 'auto';
        gameContainer.innerHTML = `
            <div class="game-header" style="text-align:center;">
                <h2 style="font-family:'Orbitron',sans-serif;font-size:2rem;color:#ff7043;letter-spacing:1px;">Current Calculator</h2>
                <div class="calculator-message" style="margin: 1rem 0; font-family: 'Pacifico', cursive; color: #ff7043; font-size: 1.2rem;"></div>
            </div>
            <div class="calculator-content"></div>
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
        const el = this.gameContainer.querySelector('.calculator-message');
        if (el) el.textContent = `⚡ ${msg}`;
    }

    selectColumns(resolve) {
        this.setMessage(1);
        const content = this.gameContainer.querySelector('.calculator-content');
        const columns = Object.keys(this.data[0] || {});
        const numericColumns = columns.filter(col => this.getColumnType(col) === 'Number');
        
        content.innerHTML = `
            <div style="margin-bottom:1.2rem;text-align:center;font-size:1.1rem;color:#fff;font-family:'Roboto',sans-serif;">
                <span style="color:#ff7043;font-size:1.3rem;">⚡ Select numerical columns to calculate with</span><br>
                <span style="font-size:1rem;">Choose columns to generate calculations:</span>
            </div>
            <div class="column-selection" style="display:flex;flex-wrap:wrap;gap:1rem;justify-content:center;margin-bottom:2rem;">
                ${numericColumns.map(col => `
                    <div class="column-card" style="background:rgba(255,112,67,0.1);padding:1rem;border-radius:12px;cursor:pointer;transition:all 0.3s;"
                         data-column="${col}">
                        <div style="color:#ff7043;font-weight:bold;">${col}</div>
                        <div style="color:#fff;font-size:0.9rem;margin-top:0.5rem;">
                            Range: ${this.getColumnRange(col)}
                        </div>
                    </div>
                `).join('')}
            </div>
            <div style="display:flex;justify-content:center;gap:1.5rem;">
                <button class="suggest-btn" style="background:#ff7043;color:#fff;padding:0.7rem 1.5rem;border-radius:20px;border:none;font-size:1rem;box-shadow:0 2px 8px #ff704344;transition:background 0.2s;">Suggest Calculations</button>
            </div>
        `;

        // Add click handlers for column selection
        content.querySelectorAll('.column-card').forEach(card => {
            card.onclick = () => {
                const col = card.dataset.column;
                if (card.classList.contains('selected')) {
                    card.classList.remove('selected');
                    card.style.background = 'rgba(255,112,67,0.1)';
                    this.selectedColumns = this.selectedColumns.filter(c => c !== col);
                } else {
                    card.classList.add('selected');
                    card.style.background = 'rgba(255,112,67,0.3)';
                    this.selectedColumns.push(col);
                }
            };
        });

        // Add suggest button handler
        content.querySelector('.suggest-btn').onclick = () => {
            if (this.selectedColumns.length > 0) {
                this.suggestCalculations(resolve);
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

    getColumnRange(column) {
        const values = this.data.map(row => Number(row[column]));
        const min = Math.min(...values);
        const max = Math.max(...values);
        return `${min.toFixed(2)} to ${max.toFixed(2)}`;
    }

    suggestCalculations(resolve) {
        this.setMessage(2);
        const content = this.gameContainer.querySelector('.calculator-content');
        
        // Generate calculation suggestions
        this.suggestions = this.generateSuggestions();
        
        content.innerHTML = `
            <div style="margin-bottom:1.2rem;text-align:center;font-size:1.1rem;color:#fff;font-family:'Roboto',sans-serif;">
                <span style="color:#ff7043;font-size:1.3rem;">⚡ Suggested Calculations</span>
            </div>
            <div class="suggestions-container" style="display:flex;flex-direction:column;gap:1.5rem;margin-bottom:2rem;">
                ${this.suggestions.map((suggestion, idx) => `
                    <div class="suggestion-card" style="background:rgba(255,112,67,0.1);padding:1.5rem;border-radius:12px;">
                        <div style="color:#ff7043;font-weight:bold;margin-bottom:0.5rem;">${suggestion.name}</div>
                        <div style="color:#fff;margin-bottom:0.5rem;">${suggestion.description}</div>
                        <div style="color:#ff7043;font-family:monospace;margin-bottom:1rem;padding:0.5rem;background:rgba(255,112,67,0.1);border-radius:4px;">
                            ${suggestion.formula}
                        </div>
                        <div style="display:flex;gap:1rem;">
                            <button class="apply-suggestion-btn" data-suggestion="${idx}" 
                                    style="background:#ff7043;color:#fff;padding:0.5rem 1rem;border-radius:20px;border:none;font-size:0.9rem;">
                                Apply Calculation
                            </button>
                            <button class="preview-suggestion-btn" data-suggestion="${idx}"
                                    style="background:transparent;color:#ff7043;padding:0.5rem 1rem;border-radius:20px;border:1px solid #ff7043;font-size:0.9rem;">
                                Preview Distribution
                            </button>
                        </div>
                    </div>
                `).join('')}
            </div>
            <div style="display:flex;justify-content:center;gap:1.5rem;">
                <button class="complete-btn" style="background:#ff7043;color:#fff;padding:0.7rem 1.5rem;border-radius:20px;border:none;font-size:1rem;box-shadow:0 2px 8px #ff704344;transition:background 0.2s;">Complete</button>
            </div>
        `;

        // Add handlers for suggestion buttons
        content.querySelectorAll('.apply-suggestion-btn').forEach(btn => {
            btn.onclick = () => this.applySuggestion(parseInt(btn.dataset.suggestion));
        });

        content.querySelectorAll('.preview-suggestion-btn').forEach(btn => {
            btn.onclick = () => this.previewSuggestion(parseInt(btn.dataset.suggestion));
        });

        content.querySelector('.complete-btn').onclick = () => {
            this.showComplete(resolve);
        };
    }

    generateSuggestions() {
        const suggestions = [];
        const cols = this.selectedColumns;
        
        // Basic statistical calculations
        if (cols.length >= 1) {
            suggestions.push({
                name: 'Normalized Values',
                description: 'Scale values to range between 0 and 1',
                formula: `(x - min) / (max - min)`,
                apply: () => this.createNormalizedColumn(cols[0])
            });
            
            suggestions.push({
                name: 'Z-Score',
                description: 'Standardize values using mean and standard deviation',
                formula: `(x - mean) / std`,
                apply: () => this.createZScoreColumn(cols[0])
            });

            suggestions.push({
                name: 'Log Transform',
                description: 'Apply natural logarithm transformation (useful for skewed data)',
                formula: `ln(x + 1)`,
                apply: () => this.createLogTransformColumn(cols[0])
            });

            suggestions.push({
                name: 'Moving Average',
                description: 'Calculate 3-point moving average',
                formula: `(x[i-1] + x[i] + x[i+1]) / 3`,
                apply: () => this.createMovingAverageColumn(cols[0])
            });

            // New health score calculations for single column
            suggestions.push({
                name: 'Completion Rate',
                description: 'Calculate completion percentage (values > 0)',
                formula: `(completed / total) * 100`,
                apply: () => this.createCompletionRateColumn(cols[0])
            });

            suggestions.push({
                name: 'Activation Score',
                description: 'Calculate activation percentage based on threshold',
                formula: `(activated / total) * 100`,
                apply: () => this.createActivationScoreColumn(cols[0])
            });
        }

        // Two-column calculations
        if (cols.length === 2) {
            suggestions.push({
                name: 'Percentage Change',
                description: 'Calculate percentage change between two columns',
                formula: `((col2 - col1) / col1) * 100`,
                apply: () => this.createPercentageChangeColumn(cols[0], cols[1])
            });

            suggestions.push({
                name: 'Weighted Average',
                description: 'Calculate weighted average of two columns',
                formula: `(col1 * 0.7 + col2 * 0.3)`,
                apply: () => this.createWeightedAverageColumn(cols[0], cols[1])
            });

            suggestions.push({
                name: 'Growth Rate',
                description: 'Calculate compound growth rate between columns',
                formula: `(col2/col1)^(1/n) - 1`,
                apply: () => this.createGrowthRateColumn(cols[0], cols[1])
            });

            suggestions.push({
                name: 'Ratio Index',
                description: 'Create a ratio index between columns',
                formula: `col1 / col2 * 100`,
                apply: () => this.createRatioIndexColumn(cols[0], cols[1])
            });

            suggestions.push({
                name: 'Efficiency Score',
                description: 'Calculate efficiency score (output/input ratio)',
                formula: `col2 / col1`,
                apply: () => this.createEfficiencyScoreColumn(cols[0], cols[1])
            });

            // New health score calculations for two columns
            suggestions.push({
                name: 'Engagement Score',
                description: 'Calculate engagement level based on frequency and recency',
                formula: `(frequency * recency_weight)`,
                apply: () => this.createEngagementScoreColumn(cols[0], cols[1])
            });

            suggestions.push({
                name: 'Adoption Rate',
                description: 'Calculate feature adoption percentage',
                formula: `(users_with_feature / total_users) * 100`,
                apply: () => this.createAdoptionRateColumn(cols[0], cols[1])
            });

            suggestions.push({
                name: 'Retention Score',
                description: 'Calculate retention probability',
                formula: `(active_users / total_users) * 100`,
                apply: () => this.createRetentionScoreColumn(cols[0], cols[1])
            });

            suggestions.push({
                name: 'Health Index',
                description: 'Calculate customer health index',
                formula: `(usage * 0.4 + engagement * 0.3 + support * 0.3)`,
                apply: () => this.createHealthIndexColumn(cols[0], cols[1], cols[2])
            });
        }

        // Three-column calculations
        if (cols.length === 3) {
            suggestions.push({
                name: 'Composite Score',
                description: 'Create a composite score from three columns',
                formula: `(col1 + col2 + col3) / 3`,
                apply: () => this.createCompositeScoreColumn(cols[0], cols[1], cols[2])
            });

            suggestions.push({
                name: 'Weighted Composite',
                description: 'Create weighted composite score (40-30-30 split)',
                formula: `(col1 * 0.4 + col2 * 0.3 + col3 * 0.3)`,
                apply: () => this.createWeightedCompositeColumn(cols[0], cols[1], cols[2])
            });

            suggestions.push({
                name: 'Performance Index',
                description: 'Calculate performance index across three metrics',
                formula: `(col1/avg1 + col2/avg2 + col3/avg3) / 3 * 100`,
                apply: () => this.createPerformanceIndexColumn(cols[0], cols[1], cols[2])
            });

            suggestions.push({
                name: 'Trend Score',
                description: 'Calculate trend score based on three time periods',
                formula: `(col3 - col1) / (col2 - col1)`,
                apply: () => this.createTrendScoreColumn(cols[0], cols[1], cols[2])
            });

            // New health score calculations for three columns
            suggestions.push({
                name: 'Customer Health Score',
                description: 'Calculate comprehensive customer health score',
                formula: `(product_usage * 0.4 + support_tickets * 0.3 + feature_adoption * 0.3)`,
                apply: () => this.createCustomerHealthScoreColumn(cols[0], cols[1], cols[2])
            });

            suggestions.push({
                name: 'Risk Score',
                description: 'Calculate customer risk score',
                formula: `(churn_risk * 0.4 + support_issues * 0.3 + usage_decline * 0.3)`,
                apply: () => this.createRiskScoreColumn(cols[0], cols[1], cols[2])
            });

            suggestions.push({
                name: 'Success Score',
                description: 'Calculate customer success score',
                formula: `(adoption * 0.4 + retention * 0.3 + expansion * 0.3)`,
                apply: () => this.createSuccessScoreColumn(cols[0], cols[1], cols[2])
            });
        }

        // Four or more columns
        if (cols.length >= 4) {
            suggestions.push({
                name: 'Multi-Metric Score',
                description: 'Create comprehensive score from multiple metrics',
                formula: `Σ(col[i] * weight[i]) / Σ(weight[i])`,
                apply: () => this.createMultiMetricScoreColumn(cols)
            });

            suggestions.push({
                name: 'Dimensional Analysis',
                description: 'Calculate dimensional score across multiple metrics',
                formula: `sqrt(Σ(col[i]^2))`,
                apply: () => this.createDimensionalScoreColumn(cols)
            });

            // New health score calculations for multiple columns
            suggestions.push({
                name: 'Comprehensive Health Score',
                description: 'Calculate comprehensive health score across multiple metrics',
                formula: `Σ(metric[i] * weight[i])`,
                apply: () => this.createComprehensiveHealthScoreColumn(cols)
            });

            suggestions.push({
                name: 'Customer Journey Score',
                description: 'Calculate customer journey progression score',
                formula: `Σ(stage[i] * progression[i])`,
                apply: () => this.createCustomerJourneyScoreColumn(cols)
            });
        }

        return suggestions;
    }

    createNormalizedColumn(column) {
        const newCol = `${column}_normalized`;
        const values = this.data.map(row => Number(row[column]));
        const min = Math.min(...values);
        const max = Math.max(...values);
        
        this.data.forEach(row => {
            const val = Number(row[column]);
            row[newCol] = (val - min) / (max - min);
        });
        return newCol;
    }

    createZScoreColumn(column) {
        const newCol = `${column}_zscore`;
        const values = this.data.map(row => Number(row[column]));
        const mean = values.reduce((a, b) => a + b) / values.length;
        const std = Math.sqrt(values.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / values.length);
        
        this.data.forEach(row => {
            const val = Number(row[column]);
            row[newCol] = (val - mean) / std;
        });
        return newCol;
    }

    createPercentageChangeColumn(col1, col2) {
        const newCol = `${col1}_${col2}_pct_change`;
        this.data.forEach(row => {
            const val1 = Number(row[col1]);
            const val2 = Number(row[col2]);
            row[newCol] = val1 !== 0 ? ((val2 - val1) / val1) * 100 : null;
        });
        return newCol;
    }

    createWeightedAverageColumn(col1, col2) {
        const newCol = `${col1}_${col2}_weighted_avg`;
        this.data.forEach(row => {
            const val1 = Number(row[col1]);
            const val2 = Number(row[col2]);
            row[newCol] = (val1 * 0.7 + val2 * 0.3);
        });
        return newCol;
    }

    createCompositeScoreColumn(col1, col2, col3) {
        const newCol = `${col1}_${col2}_${col3}_composite`;
        this.data.forEach(row => {
            const val1 = Number(row[col1]);
            const val2 = Number(row[col2]);
            const val3 = Number(row[col3]);
            row[newCol] = (val1 + val2 + val3) / 3;
        });
        return newCol;
    }

    createLogTransformColumn(column) {
        const newCol = `${column}_log`;
        this.data.forEach(row => {
            const val = Number(row[column]);
            row[newCol] = Math.log(val + 1);
        });
        return newCol;
    }

    createMovingAverageColumn(column) {
        const newCol = `${column}_moving_avg`;
        const values = this.data.map(row => Number(row[column]));
        
        this.data.forEach((row, i) => {
            const start = Math.max(0, i - 1);
            const end = Math.min(values.length, i + 2);
            const window = values.slice(start, end);
            row[newCol] = window.reduce((a, b) => a + b) / window.length;
        });
        return newCol;
    }

    createGrowthRateColumn(col1, col2) {
        const newCol = `${col1}_${col2}_growth_rate`;
        this.data.forEach(row => {
            const val1 = Number(row[col1]);
            const val2 = Number(row[col2]);
            row[newCol] = val1 !== 0 ? Math.pow(val2/val1, 1/this.data.length) - 1 : null;
        });
        return newCol;
    }

    createRatioIndexColumn(col1, col2) {
        const newCol = `${col1}_${col2}_ratio_index`;
        this.data.forEach(row => {
            const val1 = Number(row[col1]);
            const val2 = Number(row[col2]);
            row[newCol] = val2 !== 0 ? (val1 / val2) * 100 : null;
        });
        return newCol;
    }

    createEfficiencyScoreColumn(col1, col2) {
        const newCol = `${col1}_${col2}_efficiency`;
        this.data.forEach(row => {
            const val1 = Number(row[col1]);
            const val2 = Number(row[col2]);
            row[newCol] = val1 !== 0 ? val2 / val1 : null;
        });
        return newCol;
    }

    createWeightedCompositeColumn(col1, col2, col3) {
        const newCol = `${col1}_${col2}_${col3}_weighted`;
        this.data.forEach(row => {
            const val1 = Number(row[col1]);
            const val2 = Number(row[col2]);
            const val3 = Number(row[col3]);
            row[newCol] = (val1 * 0.4 + val2 * 0.3 + val3 * 0.3);
        });
        return newCol;
    }

    createPerformanceIndexColumn(col1, col2, col3) {
        const newCol = `${col1}_${col2}_${col3}_performance`;
        const avg1 = this.calculateAverage(col1);
        const avg2 = this.calculateAverage(col2);
        const avg3 = this.calculateAverage(col3);
        
        this.data.forEach(row => {
            const val1 = Number(row[col1]);
            const val2 = Number(row[col2]);
            const val3 = Number(row[col3]);
            row[newCol] = ((val1/avg1 + val2/avg2 + val3/avg3) / 3) * 100;
        });
        return newCol;
    }

    createTrendScoreColumn(col1, col2, col3) {
        const newCol = `${col1}_${col2}_${col3}_trend`;
        this.data.forEach(row => {
            const val1 = Number(row[col1]);
            const val2 = Number(row[col2]);
            const val3 = Number(row[col3]);
            row[newCol] = (val2 - val1) !== 0 ? (val3 - val1) / (val2 - val1) : null;
        });
        return newCol;
    }

    createMultiMetricScoreColumn(columns) {
        const newCol = `multi_metric_score`;
        const weights = columns.map((_, i) => 1 / columns.length);
        
        this.data.forEach(row => {
            let sum = 0;
            let weightSum = 0;
            columns.forEach((col, i) => {
                const val = Number(row[col]);
                if (!isNaN(val)) {
                    sum += val * weights[i];
                    weightSum += weights[i];
                }
            });
            row[newCol] = weightSum > 0 ? sum / weightSum : null;
        });
        return newCol;
    }

    createDimensionalScoreColumn(columns) {
        const newCol = `dimensional_score`;
        this.data.forEach(row => {
            let sumSquares = 0;
            columns.forEach(col => {
                const val = Number(row[col]);
                if (!isNaN(val)) {
                    sumSquares += Math.pow(val, 2);
                }
            });
            row[newCol] = Math.sqrt(sumSquares);
        });
        return newCol;
    }

    calculateAverage(column) {
        const values = this.data.map(row => Number(row[column])).filter(v => !isNaN(v));
        return values.reduce((a, b) => a + b, 0) / values.length;
    }

    applySuggestion(suggestionIndex) {
        const suggestion = this.suggestions[suggestionIndex];
        if (suggestion && suggestion.apply) {
            const newCol = suggestion.apply();
            this.setMessage(3);
            // Show success message
            const content = this.gameContainer.querySelector('.calculator-content');
            const suggestionCard = content.querySelector(`[data-suggestion="${suggestionIndex}"]`).closest('.suggestion-card');
            suggestionCard.style.background = 'rgba(255,112,67,0.2)';
            suggestionCard.innerHTML += `
                <div style="color:#ff7043;margin-top:1rem;font-size:0.9rem;">
                    ✓ Created new column: ${newCol}
                </div>
            `;
        }
    }

    previewSuggestion(suggestionIndex) {
        const suggestion = this.suggestions[suggestionIndex];
        if (suggestion && suggestion.apply) {
            const newCol = suggestion.apply();
            const values = this.data.map(row => row[newCol]).filter(v => v !== null);
            
            // Calculate distribution statistics
            const stats = this.calculateDistributionStats(values);
            
            const content = this.gameContainer.querySelector('.calculator-content');
            const suggestionCard = content.querySelector(`[data-suggestion="${suggestionIndex}"]`).closest('.suggestion-card');
            
            // Show preview modal
            const modal = document.createElement('div');
            modal.style.position = 'fixed';
            modal.style.top = '50%';
            modal.style.left = '50%';
            modal.style.transform = 'translate(-50%, -50%)';
            modal.style.background = 'rgba(10, 20, 40, 0.95)';
            modal.style.padding = '2rem';
            modal.style.borderRadius = '12px';
            modal.style.boxShadow = '0 4px 20px rgba(255,112,67,0.2)';
            modal.style.zIndex = '10000';
            
            modal.innerHTML = `
                <div style="color:#ff7043;font-weight:bold;margin-bottom:1rem;">Distribution: ${newCol}</div>
                <div style="color:#fff;margin-bottom:1rem;">
                    <div>Mean: ${stats.mean.toFixed(2)}</div>
                    <div>Median: ${stats.median.toFixed(2)}</div>
                    <div>Std Dev: ${stats.std.toFixed(2)}</div>
                    <div>Min: ${stats.min.toFixed(2)}</div>
                    <div>Max: ${stats.max.toFixed(2)}</div>
                </div>
                <div style="color:#fff;margin-bottom:1rem;">
                    <div>Sample Values:</div>
                    ${values.slice(0, 5).map(v => `<div>${v.toFixed(2)}</div>`).join('')}
                </div>
                <button style="background:#ff7043;color:#fff;padding:0.5rem 1rem;border-radius:20px;border:none;font-size:0.9rem;">Close</button>
            `;
            
            modal.querySelector('button').onclick = () => modal.remove();
            document.body.appendChild(modal);
        }
    }

    calculateDistributionStats(values) {
        const sorted = [...values].sort((a, b) => a - b);
        const mean = values.reduce((a, b) => a + b) / values.length;
        const std = Math.sqrt(values.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / values.length);
        const median = sorted.length % 2 === 0 
            ? (sorted[sorted.length/2 - 1] + sorted[sorted.length/2]) / 2
            : sorted[Math.floor(sorted.length/2)];
        
        return {
            mean,
            median,
            std,
            min: sorted[0],
            max: sorted[sorted.length - 1]
        };
    }

    showComplete(resolve) {
        this.setMessage(4);
        const content = this.gameContainer.querySelector('.calculator-content');
        content.innerHTML = `
            <div class="game-complete" style="text-align:center;">
                <h2 style="color:#ff7043;">Calculations Complete!</h2>
                <p style="color:#fff;">New calculated fields have been added to your data!</p>
                <button class="complete-button" style="margin-top:1.5rem;background:#ff7043;color:#fff;padding:0.7rem 1.5rem;border-radius:20px;border:none;font-size:1rem;">Finish</button>
            </div>
        `;
        content.querySelector('.complete-button').onclick = () => {
            this.container.remove();
            resolve(this.data);
        };
    }

    // New calculation methods for health scores
    createCompletionRateColumn(column) {
        const newCol = `${column}_completion_rate`;
        const total = this.data.length;
        const completed = this.data.filter(row => Number(row[column]) > 0).length;
        
        this.data.forEach(row => {
            row[newCol] = (completed / total) * 100;
        });
        return newCol;
    }

    createActivationScoreColumn(column) {
        const newCol = `${column}_activation_score`;
        const threshold = this.calculateAverage(column) * 0.7; // 70% of average as threshold
        const total = this.data.length;
        const activated = this.data.filter(row => Number(row[column]) >= threshold).length;
        
        this.data.forEach(row => {
            row[newCol] = (activated / total) * 100;
        });
        return newCol;
    }

    createEngagementScoreColumn(frequencyCol, recencyCol) {
        const newCol = `${frequencyCol}_${recencyCol}_engagement`;
        const maxFreq = Math.max(...this.data.map(row => Number(row[frequencyCol])));
        const maxRec = Math.max(...this.data.map(row => Number(row[recencyCol])));
        
        this.data.forEach(row => {
            const freq = Number(row[frequencyCol]) / maxFreq;
            const rec = Number(row[recencyCol]) / maxRec;
            row[newCol] = (freq * 0.7 + rec * 0.3) * 100;
        });
        return newCol;
    }

    createAdoptionRateColumn(usersCol, totalCol) {
        const newCol = `${usersCol}_${totalCol}_adoption`;
        this.data.forEach(row => {
            const users = Number(row[usersCol]);
            const total = Number(row[totalCol]);
            row[newCol] = total > 0 ? (users / total) * 100 : null;
        });
        return newCol;
    }

    createRetentionScoreColumn(activeCol, totalCol) {
        const newCol = `${activeCol}_${totalCol}_retention`;
        this.data.forEach(row => {
            const active = Number(row[activeCol]);
            const total = Number(row[totalCol]);
            row[newCol] = total > 0 ? (active / total) * 100 : null;
        });
        return newCol;
    }

    createHealthIndexColumn(usageCol, engagementCol, supportCol) {
        const newCol = `${usageCol}_${engagementCol}_${supportCol}_health`;
        const maxUsage = Math.max(...this.data.map(row => Number(row[usageCol]) || 0));
        const maxEng = Math.max(...this.data.map(row => Number(row[engagementCol]) || 0));
        const maxSup = Math.max(...this.data.map(row => Number(row[supportCol]) || 0));
        this.data.forEach(row => {
            const usage = maxUsage ? Number(row[usageCol]) / maxUsage : 0;
            const engagement = maxEng ? Number(row[engagementCol]) / maxEng : 0;
            const support = maxSup ? Number(row[supportCol]) / maxSup : 0;
            row[newCol] = (usage * 0.4 + engagement * 0.3 + support * 0.3) * 100;
        });
        return newCol;
    }

    createCustomerHealthScoreColumn(usageCol, supportCol, adoptionCol) {
        const newCol = `${usageCol}_${supportCol}_${adoptionCol}_customer_health`;
        const maxUsage = Math.max(...this.data.map(row => Number(row[usageCol]) || 0));
        const maxSup = Math.max(...this.data.map(row => Number(row[supportCol]) || 0));
        const maxAdopt = Math.max(...this.data.map(row => Number(row[adoptionCol]) || 0));
        
        this.data.forEach(row => {
            const usage = maxUsage ? Number(row[usageCol]) / maxUsage : 0;
            const support = 1 - (maxSup ? Number(row[supportCol]) / maxSup : 0); // Invert support tickets
            const adoption = maxAdopt ? Number(row[adoptionCol]) / maxAdopt : 0;
            row[newCol] = (usage * 0.4 + support * 0.3 + adoption * 0.3) * 100;
        });
        return newCol;
    }

    createRiskScoreColumn(churnCol, supportCol, usageCol) {
        const newCol = `${churnCol}_${supportCol}_${usageCol}_risk`;
        const maxChurn = Math.max(...this.data.map(row => Number(row[churnCol]) || 0));
        const maxSup = Math.max(...this.data.map(row => Number(row[supportCol]) || 0));
        const maxUsage = Math.max(...this.data.map(row => Number(row[usageCol]) || 0));
        
        this.data.forEach(row => {
            const churn = maxChurn ? Number(row[churnCol]) / maxChurn : 0;
            const support = maxSup ? Number(row[supportCol]) / maxSup : 0;
            const usage = 1 - (maxUsage ? Number(row[usageCol]) / maxUsage : 0); // Invert usage for risk
            row[newCol] = (churn * 0.4 + support * 0.3 + usage * 0.3) * 100;
        });
        return newCol;
    }

    createSuccessScoreColumn(adoptionCol, retentionCol, expansionCol) {
        const newCol = `${adoptionCol}_${retentionCol}_${expansionCol}_success`;
        const maxAdopt = Math.max(...this.data.map(row => Number(row[adoptionCol]) || 0));
        const maxRet = Math.max(...this.data.map(row => Number(row[retentionCol]) || 0));
        const maxExp = Math.max(...this.data.map(row => Number(row[expansionCol]) || 0));
        
        this.data.forEach(row => {
            const adoption = maxAdopt ? Number(row[adoptionCol]) / maxAdopt : 0;
            const retention = maxRet ? Number(row[retentionCol]) / maxRet : 0;
            const expansion = maxExp ? Number(row[expansionCol]) / maxExp : 0;
            row[newCol] = (adoption * 0.4 + retention * 0.3 + expansion * 0.3) * 100;
        });
        return newCol;
    }

    createComprehensiveHealthScoreColumn(columns) {
        const newCol = `comprehensive_health_score`;
        const weights = columns.map((_, i) => 1 / columns.length);
        const maxValues = columns.map(col => Math.max(...this.data.map(row => Number(row[col]) || 0)));
        
        this.data.forEach(row => {
            let score = 0;
            columns.forEach((col, i) => {
                const val = Number(row[col]) || 0;
                if (!isNaN(val)) {
                    score += (val / maxValues[i]) * weights[i];
                }
            });
            row[newCol] = score * 100;
        });
        return newCol;
    }

    createCustomerJourneyScoreColumn(columns) {
        const newCol = `customer_journey_score`;
        const stageWeights = columns.map((_, i) => (i + 1) / columns.length);
        
        this.data.forEach(row => {
            let score = 0;
            let weightSum = 0;
            columns.forEach((col, i) => {
                const val = Number(row[col]) || 0;
                if (!isNaN(val)) {
                    score += val * stageWeights[i];
                    weightSum += stageWeights[i];
                }
            });
            row[newCol] = weightSum > 0 ? (score / weightSum) * 100 : null;
        });
        return newCol;
    }
} 