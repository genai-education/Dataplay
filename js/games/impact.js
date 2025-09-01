class InsightImpact {
    constructor(data) {
        this.data = JSON.parse(JSON.stringify(data));
        this.name = "Insight Impact";
        this.description = "A business impact analysis game that connects data insights to business outcomes";
        this.icon = "💥";
        this.container = null;
        this.selectedMetrics = [];
        this.relationships = [];
        this.personality = "Strategic and impactful";
        this.analysisTypes = {
            correlation: "Correlation Analysis",
            regression: "Regression Analysis",
            timeSeries: "Time Series Analysis",
            clustering: "Cluster Analysis"
        };
        this.currentAnalysisType = 'correlation';
    }

    async play() {
        // Reset state
        this.selectedMetrics = [];
        this.relationships = [];
        
        // Create game interface
        this.createGameInterface();
        
        // Show introduction
        await this.showIntroduction();
        
        // Start the game flow
        this.selectMetrics();
    }

    createGameInterface() {
        // Remove any existing overlays
        document.querySelectorAll('.impact-game-overlay').forEach(el => el.remove());

        // Create overlay
        const overlay = document.createElement('div');
        overlay.className = 'impact-game-overlay';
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

        // Create main container
        this.container = document.createElement('div');
        this.container.className = 'game-container impact-game';
        this.container.style.maxWidth = '800px';
        this.container.style.width = '95vw';
        this.container.style.maxHeight = '90vh';
        this.container.style.overflowY = 'auto';

        overlay.appendChild(this.container);
        document.body.appendChild(overlay);
        this.overlay = overlay;

        // Enhanced game-specific styles
        const style = document.createElement('style');
        style.textContent = `
            .impact-game-overlay {
                position: fixed !important;
                top: 0; left: 0; width: 100vw; height: 100vh;
                background: rgba(10, 20, 40, 0.92);
                z-index: 9999;
                display: flex;
                align-items: center;
                justify-content: center;
            }
            .impact-game {
                background: linear-gradient(135deg, #1a237e 0%, #0d47a1 100%);
                color: #fff;
                padding: 20px;
                border-radius: 10px;
                box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
            }
            .metric-card {
                background: rgba(255, 255, 255, 0.1);
                border: 1px solid rgba(255, 255, 255, 0.2);
                border-radius: 8px;
                padding: 15px;
                margin: 10px;
                cursor: pointer;
                transition: all 0.3s ease;
                position: relative;
                overflow: hidden;
            }
            .metric-card:hover {
                transform: translateY(-2px);
                box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
            }
            .metric-card.selected {
                background: rgba(0, 229, 255, 0.2);
                border-color: #00e5ff;
            }
            .metric-card .metric-stats {
                font-size: 0.9em;
                opacity: 0.8;
                margin-top: 8px;
            }
            .relationship-line {
                stroke: #00e5ff;
                stroke-width: 2;
                stroke-dasharray: 5,5;
                animation: dash 1s linear infinite;
            }
            .relationship-line.strong {
                stroke-width: 3;
                stroke: #4caf50;
            }
            .relationship-line.weak {
                stroke-width: 1;
                stroke: #ff9800;
            }
            @keyframes dash {
                to {
                    stroke-dashoffset: -10;
                }
            }
            .impact-preview {
                background: rgba(0, 0, 0, 0.2);
                border-radius: 8px;
                padding: 20px;
                margin-top: 20px;
            }
            .impact-chart {
                width: 100%;
                height: 400px;
                margin-top: 20px;
                background: rgba(0, 0, 0, 0.1);
                border-radius: 8px;
            }
            .analysis-controls {
                display: flex;
                gap: 10px;
                margin-bottom: 20px;
            }
            .analysis-type-button {
                background: rgba(255, 255, 255, 0.1);
                border: 1px solid rgba(255, 255, 255, 0.2);
                color: white;
                padding: 8px 16px;
                border-radius: 4px;
                cursor: pointer;
                transition: all 0.3s ease;
            }
            .analysis-type-button.active {
                background: rgba(0, 229, 255, 0.2);
                border-color: #00e5ff;
            }
            .impact-bar {
                height: 20px;
                background: linear-gradient(90deg, #00e5ff, #4caf50);
                border-radius: 4px;
                margin: 5px 0;
                transition: width 0.3s ease;
            }
            .impact-bar.negative {
                background: linear-gradient(90deg, #ff9800, #f44336);
            }
            .confidence-indicator {
                display: inline-block;
                width: 10px;
                height: 10px;
                border-radius: 50%;
                margin-right: 5px;
            }
            .confidence-high { background: #4caf50; }
            .confidence-medium { background: #ff9800; }
            .confidence-low { background: #f44336; }
            .scenario-controls {
                margin-top: 20px;
                padding: 15px;
                background: rgba(0, 0, 0, 0.1);
                border-radius: 8px;
            }
            .scenario-preset {
                background: rgba(255, 255, 255, 0.1);
                border: 1px solid rgba(255, 255, 255, 0.2);
                color: white;
                padding: 8px 16px;
                border-radius: 4px;
                cursor: pointer;
                margin: 5px;
                transition: all 0.3s ease;
            }
            .scenario-preset:hover {
                background: rgba(0, 229, 255, 0.2);
            }
        `;
        document.head.appendChild(style);
    }

    async showIntroduction() {
        const intro = document.createElement('div');
        intro.className = 'game-intro';
        intro.innerHTML = `
            <h2>Welcome to Insight Impact! 💥</h2>
            <p>Discover how your data insights drive business value. Select metrics to analyze their relationships and impact on key business outcomes.</p>
            <button class="start-button">Begin Analysis</button>
        `;
        
        this.container.appendChild(intro);
        
        return new Promise(resolve => {
            const startButton = intro.querySelector('.start-button');
            startButton.addEventListener('click', () => {
                intro.remove();
                resolve();
            });
        });
    }

    selectMetrics() {
        const selectionContainer = document.createElement('div');
        selectionContainer.className = 'metric-selection';
        selectionContainer.innerHTML = `
            <h3>Select Metrics to Analyze</h3>
            <p>Choose 2-4 metrics to explore their relationships and business impact.</p>
            <div class="analysis-controls">
                ${Object.entries(this.analysisTypes).map(([key, label]) => `
                    <button class="analysis-type-button ${key === this.currentAnalysisType ? 'active' : ''}"
                            data-type="${key}">${label}</button>
                `).join('')}
            </div>
            <div class="metric-grid"></div>
        `;

        // Add analysis type selection handlers
        selectionContainer.querySelectorAll('.analysis-type-button').forEach(button => {
            button.addEventListener('click', () => {
                this.currentAnalysisType = button.dataset.type;
                selectionContainer.querySelectorAll('.analysis-type-button').forEach(b => 
                    b.classList.remove('active'));
                button.classList.add('active');
                if (this.selectedMetrics.length >= 2) {
                    this.analyzeRelationships();
                }
            });
        });

        const metricGrid = selectionContainer.querySelector('.metric-grid');
        
        // Get numerical columns for metrics
        const numericalColumns = Object.keys(this.data[0]).filter(key => 
            typeof this.data[0][key] === 'number'
        );

        numericalColumns.forEach(column => {
            const stats = this.calculateMetricStats(column);
            const card = document.createElement('div');
            card.className = 'metric-card';
            card.innerHTML = `
                <h4>${column}</h4>
                <div class="metric-stats">
                    <p>Mean: ${stats.mean.toFixed(2)}</p>
                    <p>Std Dev: ${stats.stdDev.toFixed(2)}</p>
                    <p>Trend: ${stats.trend > 0 ? '↑' : stats.trend < 0 ? '↓' : '→'} ${Math.abs(stats.trend).toFixed(2)}%</p>
                </div>
            `;
            
            card.addEventListener('click', () => {
                card.classList.toggle('selected');
                if (card.classList.contains('selected')) {
                    this.selectedMetrics.push(column);
                } else {
                    this.selectedMetrics = this.selectedMetrics.filter(m => m !== column);
                }
                
                if (this.selectedMetrics.length >= 2) {
                    this.analyzeRelationships();
                }
            });
            
            metricGrid.appendChild(card);
        });

        this.container.appendChild(selectionContainer);
    }

    calculateMetricStats(column) {
        const values = this.data.map(row => row[column]);
        const mean = values.reduce((a, b) => a + b, 0) / values.length;
        const stdDev = Math.sqrt(
            values.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / values.length
        );
        
        // Calculate trend (simple linear regression)
        const n = values.length;
        const xMean = (n - 1) / 2;
        const yMean = mean;
        const slope = values.reduce((sum, y, x) => 
            sum + (x - xMean) * (y - yMean), 0) / 
            values.reduce((sum, _, x) => 
                sum + Math.pow(x - xMean, 2), 0);
        
        const trend = (slope / mean) * 100; // Percentage change
        
        return { mean, stdDev, trend };
    }

    analyzeRelationships() {
        // Remove existing analysis
        const existingAnalysis = this.container.querySelector('.impact-preview');
        if (existingAnalysis) {
            existingAnalysis.remove();
        }

        const analysis = document.createElement('div');
        analysis.className = 'impact-preview';
        
        // Calculate relationships based on selected analysis type
        const relationships = this.calculateRelationships();
        
        // Create enhanced visualization
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('width', '100%');
        svg.setAttribute('height', '400');
        svg.className = 'impact-chart';

        // Draw relationship lines with strength indicators
        relationships.forEach(rel => {
            const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
            line.setAttribute('x1', rel.x1);
            line.setAttribute('y1', rel.y1);
            line.setAttribute('x2', rel.x2);
            line.setAttribute('y2', rel.y2);
            line.className = `relationship-line ${rel.strength}`;
            svg.appendChild(line);

            // Add strength indicator
            const strength = document.createElementNS('http://www.w3.org/2000/svg', 'text');
            strength.setAttribute('x', (rel.x1 + rel.x2) / 2);
            strength.setAttribute('y', (rel.y1 + rel.y2) / 2 - 10);
            strength.setAttribute('text-anchor', 'middle');
            strength.setAttribute('fill', '#fff');
            strength.textContent = `${rel.impact}%`;
            svg.appendChild(strength);
        });

        analysis.innerHTML = `
            <h3>Metric Relationships</h3>
            <div class="relationships">
                ${relationships.map(rel => `
                    <div class="relationship">
                        <div class="confidence-indicator ${rel.confidenceClass}"></div>
                        <strong>${rel.metric1}</strong> → <strong>${rel.metric2}</strong>
                        <p>Impact: ${rel.impact}%</p>
                        <p>Confidence: ${rel.confidence}%</p>
                        <p>Analysis: ${rel.analysis}</p>
                    </div>
                `).join('')}
            </div>
        `;
        
        analysis.appendChild(svg);
        this.container.appendChild(analysis);

        // Add scenario controls
        this.addScenarioControls(relationships);
    }

    calculateRelationships() {
        const relationships = [];
        
        for (let i = 0; i < this.selectedMetrics.length; i++) {
            for (let j = i + 1; j < this.selectedMetrics.length; j++) {
                const metric1 = this.selectedMetrics[i];
                const metric2 = this.selectedMetrics[j];
                
                let analysis, impact, confidence;
                
                switch (this.currentAnalysisType) {
                    case 'correlation':
                        const correlation = this.calculateCorrelation(metric1, metric2);
                        impact = Math.abs(correlation * 100);
                        analysis = `Correlation: ${correlation.toFixed(2)}`;
                        break;
                    
                    case 'regression':
                        const regression = this.calculateRegression(metric1, metric2);
                        impact = Math.abs(regression.r2 * 100);
                        analysis = `R²: ${regression.r2.toFixed(2)}, Slope: ${regression.slope.toFixed(2)}`;
                        break;
                    
                    case 'timeSeries':
                        const timeSeries = this.calculateTimeSeries(metric1, metric2);
                        impact = timeSeries.correlation * 100;
                        analysis = `Lag: ${timeSeries.lag}, Correlation: ${timeSeries.correlation.toFixed(2)}`;
                        break;
                    
                    case 'clustering':
                        const clustering = this.calculateClustering(metric1, metric2);
                        impact = clustering.silhouette * 100;
                        analysis = `Clusters: ${clustering.clusters}, Silhouette: ${clustering.silhouette.toFixed(2)}`;
                        break;
                }
                
                confidence = this.calculateConfidence(metric1, metric2);
                const confidenceClass = confidence >= 80 ? 'confidence-high' : 
                                     confidence >= 50 ? 'confidence-medium' : 
                                     'confidence-low';
                
                relationships.push({
                    metric1,
                    metric2,
                    impact: impact.toFixed(1),
                    confidence: confidence.toFixed(1),
                    confidenceClass,
                    analysis,
                    strength: impact >= 70 ? 'strong' : impact >= 30 ? 'medium' : 'weak',
                    x1: 50 + i * 100,
                    y1: 200,
                    x2: 50 + j * 100,
                    y2: 200
                });
            }
        }
        
        return relationships;
    }

    calculateRegression(metric1, metric2) {
        const values1 = this.data.map(row => row[metric1]);
        const values2 = this.data.map(row => row[metric2]);
        
        const n = values1.length;
        const sumX = values1.reduce((a, b) => a + b, 0);
        const sumY = values2.reduce((a, b) => a + b, 0);
        const sumXY = values1.reduce((a, b, i) => a + b * values2[i], 0);
        const sumX2 = values1.reduce((a, b) => a + b * b, 0);
        
        const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
        const intercept = (sumY - slope * sumX) / n;
        
        // Calculate R²
        const yMean = sumY / n;
        const ssTotal = values2.reduce((a, b) => a + Math.pow(b - yMean, 2), 0);
        const ssResidual = values2.reduce((a, b, i) => 
            a + Math.pow(b - (slope * values1[i] + intercept), 2), 0);
        const r2 = 1 - (ssResidual / ssTotal);
        
        return { slope, intercept, r2 };
    }

    calculateTimeSeries(metric1, metric2) {
        const values1 = this.data.map(row => row[metric1]);
        const values2 = this.data.map(row => row[metric2]);
        
        // Find optimal lag
        let maxCorrelation = 0;
        let optimalLag = 0;
        
        for (let lag = 0; lag < Math.min(10, values1.length); lag++) {
            const correlation = this.calculateLagCorrelation(values1, values2, lag);
            if (Math.abs(correlation) > Math.abs(maxCorrelation)) {
                maxCorrelation = correlation;
                optimalLag = lag;
            }
        }
        
        return {
            lag: optimalLag,
            correlation: maxCorrelation
        };
    }

    calculateLagCorrelation(values1, values2, lag) {
        const n = values1.length - lag;
        const values1Lag = values1.slice(0, n);
        const values2Lag = values2.slice(lag);
        
        return this.calculateCorrelation(values1Lag, values2Lag);
    }

    calculateClustering(metric1, metric2) {
        const values1 = this.data.map(row => row[metric1]);
        const values2 = this.data.map(row => row[metric2]);
        
        // Simple k-means clustering
        const k = 3; // Number of clusters
        const points = values1.map((v, i) => ({ x: v, y: values2[i] }));
        const clusters = this.kMeansClustering(points, k);
        
        // Calculate silhouette score
        const silhouette = this.calculateSilhouetteScore(points, clusters);
        
        return {
            clusters: k,
            silhouette
        };
    }

    kMeansClustering(points, k) {
        // Initialize centroids randomly
        let centroids = points.slice(0, k);
        let clusters = Array(k).fill().map(() => []);
        
        // Iterate until convergence
        let changed;
        do {
            changed = false;
            clusters = Array(k).fill().map(() => []);
            
            // Assign points to nearest centroid
            points.forEach(point => {
                let minDist = Infinity;
                let nearestCentroid = 0;
                
                centroids.forEach((centroid, i) => {
                    const dist = Math.pow(point.x - centroid.x, 2) + 
                               Math.pow(point.y - centroid.y, 2);
                    if (dist < minDist) {
                        minDist = dist;
                        nearestCentroid = i;
                    }
                });
                
                clusters[nearestCentroid].push(point);
            });
            
            // Update centroids
            centroids = clusters.map(cluster => {
                if (cluster.length === 0) return centroids[clusters.indexOf(cluster)];
                
                const sumX = cluster.reduce((a, p) => a + p.x, 0);
                const sumY = cluster.reduce((a, p) => a + p.y, 0);
                return {
                    x: sumX / cluster.length,
                    y: sumY / cluster.length
                };
            });
            
            changed = true;
        } while (changed);
        
        return clusters;
    }

    calculateSilhouetteScore(points, clusters) {
        // Simplified silhouette score calculation
        const scores = points.map(point => {
            const cluster = clusters.find(c => c.includes(point));
            if (!cluster) return 0;
            
            const a = this.calculateAverageDistance(point, cluster.filter(p => p !== point));
            const b = Math.min(...clusters
                .filter(c => c !== cluster)
                .map(c => this.calculateAverageDistance(point, c)));
            
            return (b - a) / Math.max(a, b);
        });
        
        return scores.reduce((a, b) => a + b, 0) / scores.length;
    }

    calculateAverageDistance(point, points) {
        if (points.length === 0) return 0;
        
        return points.reduce((sum, p) => 
            sum + Math.sqrt(
                Math.pow(point.x - p.x, 2) + 
                Math.pow(point.y - p.y, 2)
            ), 0) / points.length;
    }

    addScenarioControls(relationships) {
        const controls = document.createElement('div');
        controls.className = 'scenario-controls';
        controls.innerHTML = `
            <h3>Impact Simulation</h3>
            <p>Adjust metrics to see their impact on related measures:</p>
            ${this.selectedMetrics.map(metric => `
                <div class="metric-control">
                    <label>${metric}:</label>
                    <input type="range" min="-50" max="50" value="0" 
                           data-metric="${metric}" class="impact-slider">
                    <span class="impact-value">0%</span>
                </div>
            `).join('')}
            <div class="scenario-presets">
                <h4>Scenario Presets</h4>
                <button class="scenario-preset" data-scenario="optimistic">Optimistic</button>
                <button class="scenario-preset" data-scenario="pessimistic">Pessimistic</button>
                <button class="scenario-preset" data-scenario="balanced">Balanced</button>
            </div>
            <div class="simulation-results"></div>
        `;

        // Add event listeners to sliders
        controls.querySelectorAll('.impact-slider').forEach(slider => {
            slider.addEventListener('input', (e) => {
                const metric = e.target.dataset.metric;
                const value = parseInt(e.target.value);
                e.target.nextElementSibling.textContent = `${value}%`;
                this.updateSimulation(metric, value);
            });
        });

        // Add scenario preset handlers
        controls.querySelectorAll('.scenario-preset').forEach(button => {
            button.addEventListener('click', () => {
                const scenario = button.dataset.scenario;
                this.applyScenario(scenario);
            });
        });

        this.container.appendChild(controls);
    }

    applyScenario(scenario) {
        const scenarios = {
            optimistic: [20, 15, 10, 5],
            pessimistic: [-20, -15, -10, -5],
            balanced: [10, -10, 5, -5]
        };
        
        const values = scenarios[scenario];
        this.selectedMetrics.forEach((metric, i) => {
            const slider = this.container.querySelector(`[data-metric="${metric}"]`);
            const value = values[i % values.length];
            slider.value = value;
            slider.nextElementSibling.textContent = `${value}%`;
            this.updateSimulation(metric, value);
        });
    }

    updateSimulation(changedMetric, changePercent) {
        const results = document.querySelector('.simulation-results');
        const impacts = this.calculateImpacts(changedMetric, changePercent);
        
        results.innerHTML = `
            <h4>Projected Impacts:</h4>
            ${impacts.map(impact => `
                <div class="impact-result">
                    <strong>${impact.metric}</strong>: ${impact.change > 0 ? '+' : ''}${impact.change}%
                    <div class="impact-bar" style="width: ${Math.abs(impact.change)}%"></div>
                </div>
            `).join('')}
        `;
    }

    calculateImpacts(changedMetric, changePercent) {
        return this.selectedMetrics
            .filter(metric => metric !== changedMetric)
            .map(metric => {
                const relationship = this.relationships.find(r => 
                    (r.metric1 === changedMetric && r.metric2 === metric) ||
                    (r.metric1 === metric && r.metric2 === changedMetric)
                );
                
                if (relationship) {
                    const impact = (changePercent * relationship.impact) / 100;
                    return {
                        metric,
                        change: impact.toFixed(1)
                    };
                }
                
                return {
                    metric,
                    change: 0
                };
            });
    }

    showComplete() {
        const complete = document.createElement('div');
        complete.className = 'game-complete';
        complete.innerHTML = `
            <h2>Analysis Complete! 🎉</h2>
            <p>You've discovered key relationships between your metrics and their business impact.</p>
            <button class="export-button">Export Analysis</button>
        `;
        
        this.container.appendChild(complete);
        
        const exportButton = complete.querySelector('.export-button');
        exportButton.addEventListener('click', () => {
            this.exportAnalysis();
        });
        // Add a finish button to close the overlay
        const finishButton = document.createElement('button');
        finishButton.textContent = 'Finish';
        finishButton.className = 'export-button';
        finishButton.style.marginLeft = '1rem';
        complete.appendChild(finishButton);
        finishButton.addEventListener('click', () => {
            if (this.overlay) this.overlay.remove();
            this.overlay = null;
            this.container = null;
        });
    }

    exportAnalysis() {
        const analysis = {
            metrics: this.selectedMetrics,
            relationships: this.relationships,
            timestamp: new Date().toISOString()
        };
        
        const blob = new Blob([JSON.stringify(analysis, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = 'insight-impact-analysis.json';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }
} 