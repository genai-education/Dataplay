class TreasureHunter {
    constructor(data) {
        this.data = JSON.parse(JSON.stringify(data)); // Deep copy of data
        this.name = 'Treasure Hunter';
        this.description = 'Enrich your data with external insights';
        this.icon = 'hunter-icon.svg';
        this.container = null;
        this.gameContainer = null;
        this.selectedColumns = [];
        this.enrichments = [];
        this.personality = [
            "Ahoy! Ready to discover hidden treasures in your data?",
            "Choose a column to enrich with external data.",
            "Let's hunt for valuable insights!",
            "Excellent find! Let's add these treasures to your data.",
            "Treasure hunt complete! Your data is now richer!"
        ];
        
        // API endpoints for different data types
        this.apiEndpoints = {
            location: {
                name: 'OpenStreetMap',
                url: 'https://nominatim.openstreetmap.org/search',
                enrich: this.enrichLocation.bind(this)
            },
            text: {
                name: 'Wikipedia',
                url: 'https://en.wikipedia.org/w/api.php',
                enrich: this.enrichText.bind(this)
            },
            number: {
                name: 'Numbers API',
                url: 'http://numbersapi.com',
                enrich: this.enrichNumber.bind(this)
            },
            date: {
                name: 'Historical Events',
                url: 'https://byabbe.se/on-this-day',
                enrich: this.enrichDate.bind(this)
            }
        };
    }

    async play() {
        return new Promise((resolve) => {
            // Reset state
            this.selectedColumns = [];
            this.enrichments = [];
            
            this.createGameInterface();
            this.showIntro(() => this.selectColumn(resolve));
        });
    }

    createGameInterface() {
        // Remove any existing overlays
        document.querySelectorAll('.hunter-game-overlay').forEach(el => el.remove());
        
        const overlay = document.createElement('div');
        overlay.className = 'hunter-game-overlay';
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
        gameContainer.className = 'game-container hunter-game';
        gameContainer.style.maxWidth = '800px';
        gameContainer.style.width = '95vw';
        gameContainer.style.maxHeight = '90vh';
        gameContainer.style.overflowY = 'auto';
        gameContainer.innerHTML = `
            <div class="game-header" style="text-align:center;">
                <h2 style="font-family:'Orbitron',sans-serif;font-size:2rem;color:#ffd700;letter-spacing:1px;">Treasure Hunter</h2>
                <div class="hunter-message" style="margin: 1rem 0; font-family: 'Pacifico', cursive; color: #ffd700; font-size: 1.2rem;"></div>
            </div>
            <div class="hunter-content"></div>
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
        const el = this.gameContainer.querySelector('.hunter-message');
        if (el) el.textContent = `💎 ${msg}`;
    }

    selectColumn(resolve) {
        this.setMessage(1);
        const content = this.gameContainer.querySelector('.hunter-content');
        const columns = Object.keys(this.data[0] || {});
        
        content.innerHTML = `
            <div style="margin-bottom:1.2rem;text-align:center;font-size:1.1rem;color:#fff;font-family:'Roboto',sans-serif;">
                <span style="color:#ffd700;font-size:1.3rem;">💎 Select a column to enrich</span><br>
                <span style="font-size:1rem;">Choose a column to discover hidden treasures:</span>
            </div>
            <div class="column-selection" style="display:flex;flex-wrap:wrap;gap:1rem;justify-content:center;margin-bottom:2rem;">
                ${columns.map(col => `
                    <div class="column-card" style="background:rgba(255,215,0,0.1);padding:1rem;border-radius:12px;cursor:pointer;transition:all 0.3s;"
                         data-column="${col}">
                        <div style="color:#ffd700;font-weight:bold;">${col}</div>
                        <div style="color:#fff;font-size:0.9rem;margin-top:0.5rem;">
                            ${this.getColumnType(col)}
                        </div>
                    </div>
                `).join('')}
            </div>
        `;

        // Add click handlers for column selection
        content.querySelectorAll('.column-card').forEach(card => {
            card.onclick = () => {
                const col = card.dataset.column;
                this.selectedColumns = [col];
                this.findTreasures(resolve);
            };
        });
    }

    getColumnType(column) {
        const sample = this.data[0][column];
        if (!isNaN(Number(sample))) return 'Number';
        if (!isNaN(Date.parse(sample))) return 'Date';
        if (sample.match(/^[-+]?([1-8]?\d(\.\d+)?|90(\.0+)?),\s*[-+]?(180(\.0+)?|((1[0-7]\d)|([1-9]?\d))(\.\d+)?)$/)) return 'Location';
        return 'Text';
    }

    async findTreasures(resolve) {
        this.setMessage(2);
        const content = this.gameContainer.querySelector('.hunter-content');
        const column = this.selectedColumns[0];
        const type = this.getColumnType(column);
        
        // Show loading state
        content.innerHTML = `
            <div style="text-align:center;color:#ffd700;">
                <div class="loading-spinner" style="width:50px;height:50px;margin:2rem auto;border:3px solid #ffd700;border-top-color:transparent;border-radius:50%;animation:spin 1s linear infinite;"></div>
                <div>Hunting for treasures...</div>
            </div>
        `;

        // Find enrichment opportunities
        const enrichments = await this.getEnrichmentOpportunities(column, type);
        this.enrichments = enrichments;

        // Show enrichment options
        content.innerHTML = `
            <div style="margin-bottom:1.2rem;text-align:center;font-size:1.1rem;color:#fff;font-family:'Roboto',sans-serif;">
                <span style="color:#ffd700;font-size:1.3rem;">💎 Treasures Found!</span>
            </div>
            <div class="enrichments-container" style="display:flex;flex-direction:column;gap:1.5rem;margin-bottom:2rem;">
                ${enrichments.map((enrichment, idx) => `
                    <div class="enrichment-card" style="background:rgba(255,215,0,0.1);padding:1.5rem;border-radius:12px;">
                        <div style="color:#ffd700;font-weight:bold;margin-bottom:0.5rem;">${enrichment.name}</div>
                        <div style="color:#fff;margin-bottom:1rem;">${enrichment.description}</div>
                        <div style="display:flex;gap:1rem;">
                            <button class="apply-enrichment-btn" data-enrichment="${idx}" 
                                    style="background:#ffd700;color:#121212;padding:0.5rem 1rem;border-radius:20px;border:none;font-size:0.9rem;">
                                Apply Enrichment
                            </button>
                            <button class="preview-enrichment-btn" data-enrichment="${idx}"
                                    style="background:transparent;color:#ffd700;padding:0.5rem 1rem;border-radius:20px;border:1px solid #ffd700;font-size:0.9rem;">
                                Preview
                            </button>
                        </div>
                    </div>
                `).join('')}
            </div>
            <div style="display:flex;justify-content:center;gap:1.5rem;">
                <button class="complete-btn" style="background:#ffd700;color:#121212;padding:0.7rem 1.5rem;border-radius:20px;border:none;font-size:1rem;box-shadow:0 2px 8px #ffd70044;transition:background 0.2s;">Complete</button>
            </div>
        `;

        // Add handlers for enrichment buttons
        content.querySelectorAll('.apply-enrichment-btn').forEach(btn => {
            btn.onclick = () => this.applyEnrichment(parseInt(btn.dataset.enrichment));
        });

        content.querySelectorAll('.preview-enrichment-btn').forEach(btn => {
            btn.onclick = () => this.previewEnrichment(parseInt(btn.dataset.enrichment));
        });

        content.querySelector('.complete-btn').onclick = () => {
            this.showComplete(resolve);
        };
    }

    async getEnrichmentOpportunities(column, type) {
        const opportunities = [];
        const sampleValue = this.data[0][column];

        switch (type) {
            case 'Location':
                opportunities.push({
                    name: 'Location Details',
                    description: 'Add city, country, and region information',
                    apply: () => this.enrichLocation(column)
                });
                break;

            case 'Text':
                opportunities.push({
                    name: 'Wikipedia Summary',
                    description: 'Add relevant Wikipedia article summaries',
                    apply: () => this.enrichText(column)
                });
                break;

            case 'Number':
                opportunities.push({
                    name: 'Number Facts',
                    description: 'Add interesting facts about these numbers',
                    apply: () => this.enrichNumber(column)
                });
                break;

            case 'Date':
                opportunities.push({
                    name: 'Historical Events',
                    description: 'Add historical events that occurred on these dates',
                    apply: () => this.enrichDate(column)
                });
                break;
        }

        return opportunities;
    }

    async enrichLocation(column) {
        const newCol = `${column}_location_details`;
        const uniqueLocations = [...new Set(this.data.map(row => row[column]))];
        
        for (const location of uniqueLocations) {
            try {
                const response = await fetch(`${this.apiEndpoints.location.url}?q=${encodeURIComponent(location)}&format=json`);
                const data = await response.json();
                
                if (data && data.length > 0) {
                    const details = data[0];
                    this.data.forEach(row => {
                        if (row[column] === location) {
                            row[newCol] = {
                                city: details.address?.city || details.address?.town || '',
                                country: details.address?.country || '',
                                region: details.address?.state || details.address?.region || '',
                                coordinates: `${details.lat},${details.lon}`
                            };
                        }
                    });
                }
            } catch (error) {
                console.error('Location enrichment error:', error);
            }
        }
        return newCol;
    }

    async enrichText(column) {
        const newCol = `${column}_wikipedia_summary`;
        const uniqueTexts = [...new Set(this.data.map(row => row[column]))];
        
        for (const text of uniqueTexts) {
            try {
                const response = await fetch(`${this.apiEndpoints.text.url}?action=query&format=json&prop=extracts&exintro=1&titles=${encodeURIComponent(text)}`);
                const data = await response.json();
                
                if (data.query?.pages) {
                    const page = Object.values(data.query.pages)[0];
                    if (page.extract) {
                        this.data.forEach(row => {
                            if (row[column] === text) {
                                row[newCol] = page.extract.replace(/<[^>]*>/g, '');
                            }
                        });
                    }
                }
            } catch (error) {
                console.error('Text enrichment error:', error);
            }
        }
        return newCol;
    }

    async enrichNumber(column) {
        const newCol = `${column}_number_facts`;
        const uniqueNumbers = [...new Set(this.data.map(row => Number(row[column])))];
        
        for (const number of uniqueNumbers) {
            try {
                const response = await fetch(`${this.apiEndpoints.number.url}/${number}`);
                const fact = await response.text();
                
                this.data.forEach(row => {
                    if (Number(row[column]) === number) {
                        row[newCol] = fact;
                    }
                });
            } catch (error) {
                console.error('Number enrichment error:', error);
            }
        }
        return newCol;
    }

    async enrichDate(column) {
        const newCol = `${column}_historical_events`;
        const uniqueDates = [...new Set(this.data.map(row => {
            const date = new Date(row[column]);
            return `${date.getMonth() + 1}/${date.getDate()}`;
        }))];
        
        for (const date of uniqueDates) {
            try {
                const [month, day] = date.split('/');
                const response = await fetch(`${this.apiEndpoints.date.url}/${month}/${day}`);
                const data = await response.json();
                
                if (data.events) {
                    this.data.forEach(row => {
                        const rowDate = new Date(row[column]);
                        const rowDateStr = `${rowDate.getMonth() + 1}/${rowDate.getDate()}`;
                        if (rowDateStr === date) {
                            row[newCol] = data.events.map(event => event.text).join('; ');
                        }
                    });
                }
            } catch (error) {
                console.error('Date enrichment error:', error);
            }
        }
        return newCol;
    }

    applyEnrichment(enrichmentIndex) {
        const enrichment = this.enrichments[enrichmentIndex];
        if (enrichment && enrichment.apply) {
            const newCol = enrichment.apply();
            this.setMessage(3);
            
            // Show success message
            const content = this.gameContainer.querySelector('.hunter-content');
            const enrichmentCard = content.querySelector(`[data-enrichment="${enrichmentIndex}"]`).closest('.enrichment-card');
            
            const successDiv = document.createElement('div');
            successDiv.style.color = '#ffd700';
            successDiv.style.marginTop = '1rem';
            successDiv.style.fontSize = '0.9rem';
            successDiv.textContent = `✓ Added enrichment: ${newCol}`;
            
            enrichmentCard.appendChild(successDiv);
            enrichmentCard.style.background = 'rgba(255,215,0,0.2)';
        }
    }

    previewEnrichment(enrichmentIndex) {
        const enrichment = this.enrichments[enrichmentIndex];
        if (enrichment && enrichment.apply) {
            // Create a temporary copy of the data for preview
            const tempData = JSON.parse(JSON.stringify(this.data));
            const newCol = enrichment.apply.call({ data: tempData });
            const preview = tempData.slice(0, 5).map(row => row[newCol]);
            
            const content = this.gameContainer.querySelector('.hunter-content');
            const enrichmentCard = content.querySelector(`[data-enrichment="${enrichmentIndex}"]`).closest('.enrichment-card');
            
            // Show preview modal
            const modal = document.createElement('div');
            modal.style.position = 'fixed';
            modal.style.top = '50%';
            modal.style.left = '50%';
            modal.style.transform = 'translate(-50%, -50%)';
            modal.style.background = 'rgba(10, 20, 40, 0.95)';
            modal.style.padding = '2rem';
            modal.style.borderRadius = '12px';
            modal.style.boxShadow = '0 4px 20px rgba(255,215,0,0.2)';
            modal.style.zIndex = '10000';
            
            modal.innerHTML = `
                <div style="color:#ffd700;font-weight:bold;margin-bottom:1rem;">Preview: ${newCol}</div>
                <div style="color:#fff;margin-bottom:1rem;">
                    ${preview.map(val => `<div>${typeof val === 'object' ? JSON.stringify(val, null, 2) : val}</div>`).join('')}
                </div>
                <button style="background:#ffd700;color:#121212;padding:0.5rem 1rem;border-radius:20px;border:none;font-size:0.9rem;">Close</button>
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
        const content = this.gameContainer.querySelector('.hunter-content');
        content.innerHTML = `
            <div class="game-complete" style="text-align:center;">
                <h2 style="color:#ffd700;">Treasure Hunt Complete!</h2>
                <p style="color:#fff;">Your data has been enriched with valuable insights!</p>
                <button class="complete-button" style="margin-top:1.5rem;background:#ffd700;color:#121212;padding:0.7rem 1.5rem;border-radius:20px;border:none;font-size:1rem;">Finish</button>
            </div>
        `;
        
        const completeButton = content.querySelector('.complete-button');
        completeButton.onclick = () => {
            // Clean up
            this.container.remove();
            this.container = null;
            this.gameContainer = null;
            this.selectedColumns = [];
            this.enrichments = [];
            
            resolve(this.data);
        };
    }
} 