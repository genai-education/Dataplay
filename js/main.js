// DataPlay Portal Main Application
class DataPlayPortal {
    constructor() {
        this.dataModel = new DataModel();
        this.historyManager = new HistoryManager();
        this.currentGame = null;
        this.progress = 0;
        this.games = [];
        this.initializeElements();
        this.setupEventListeners();
        this.createBubbles();
        this.loadProgress();
    }

    initializeElements() {
        // Main elements
        this.dropZone = document.getElementById('dropZone');
        this.fileInput = document.getElementById('fileInput');
        this.gamesSection = document.getElementById('gamesSection');
        this.progressSection = document.getElementById('progressSection');
        this.resultsSection = document.getElementById('resultsSection');
        this.magicBall = document.getElementById('magicBall');
        this.responseText = document.getElementById('responseText');
        this.previewTable = document.getElementById('previewTable');
        
        // Progress elements
        this.progressFill = document.querySelector('.progress-fill');
        this.currentGameName = document.getElementById('currentGameName');
        this.completionPercentage = document.getElementById('completionPercentage');
        
        // Export buttons
        this.exportExcel = document.getElementById('exportExcel');
        this.exportCSV = document.getElementById('exportCSV');
        // History buttons
        this.undoButton = document.getElementById('undoButton');
        this.redoButton = document.getElementById('redoButton');
        this.timelineContainer = document.getElementById('timelineContainer');
        this.clearProgressButton = document.createElement('button');
        this.clearProgressButton.textContent = 'Reset/Upload New Data';
        this.clearProgressButton.className = 'export-button';
        this.clearProgressButton.style.margin = '1rem auto 0 auto';
        this.clearProgressButton.onclick = () => this.clearProgress();
        document.querySelector('.upload-section .upload-container').appendChild(this.clearProgressButton);
    }

    setupEventListeners() {
        // File upload handling
        this.dropZone.addEventListener('dragover', (e) => {
            e.preventDefault();
            this.dropZone.classList.add('drag-over');
        });

        this.dropZone.addEventListener('dragleave', () => {
            this.dropZone.classList.remove('drag-over');
        });

        this.dropZone.addEventListener('drop', (e) => {
            e.preventDefault();
            this.dropZone.classList.remove('drag-over');
            const file = e.dataTransfer.files[0];
            this.handleFileUpload(file);
        });

        this.fileInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            this.handleFileUpload(file);
        });

        // Magic 8-Ball interaction
        this.magicBall.addEventListener('click', () => {
            this.shakeMagicBall();
        });

        // Export handlers
        this.exportExcel.addEventListener('click', () => this.exportData('excel'));
        this.exportCSV.addEventListener('click', () => this.exportData('csv'));
        // History handlers
        this.undoButton.addEventListener('click', () => {
            this.undo();
            this.updateHistoryButtons();
        });
        this.redoButton.addEventListener('click', () => {
            this.redo();
            this.updateHistoryButtons();
        });
    }

    createBubbles() {
        setInterval(() => {
            const bubble = document.createElement('div');
            bubble.className = 'bubble';
            bubble.style.left = Math.random() * 100 + 'vw';
            bubble.style.width = Math.random() * 20 + 10 + 'px';
            bubble.style.height = bubble.style.width;
            document.querySelector('.aquatic-background').appendChild(bubble);

            setTimeout(() => {
                bubble.remove();
            }, 4000);
        }, 300);
    }

    async handleFileUpload(file) {
        if (!file) return;

        const fileType = file.name.split('.').pop().toLowerCase();
        if (!['xlsx', 'csv'].includes(fileType)) {
            this.showError('Please upload a valid .xlsx or .csv file');
            return;
        }

        try {
            this.showLoading();
            const rawData = await this.readFile(file, fileType);
            this.dataModel.setData(rawData);
            this.historyManager = new HistoryManager(this.dataModel.getData());
            this.initializeGames();
            this.showGames();
            this.hideLoading();
            this.updateHistoryButtons();
            this.renderTimeline();
            this.saveProgress();
        } catch (error) {
            this.showError('Error reading file: ' + error.message);
        }
    }

    async readFile(file, type) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            
            reader.onload = (e) => {
                try {
                    let data;
                    if (type === 'xlsx') {
                        const workbook = XLSX.read(e.target.result, { type: 'binary' });
                        const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
                        data = XLSX.utils.sheet_to_json(firstSheet);
                    } else {
                        data = Papa.parse(e.target.result, {
                            header: true,
                            skipEmptyLines: true
                        }).data;
                    }
                    resolve(data);
                } catch (error) {
                    reject(error);
                }
            };

            reader.onerror = () => reject(new Error('Error reading file'));
            
            if (type === 'xlsx') {
                reader.readAsBinaryString(file);
            } else {
                reader.readAsText(file);
            }
        });
    }

    initializeGames() {
        this.games = [
            new DataDiver(this.dataModel.getData()),
            new CoralClassifier(this.dataModel.getData()),
            new WaveWeaver(this.dataModel.getData()),
            new TreasureHunter(this.dataModel.getData()),
            new CurrentCalculator(this.dataModel.getData()),
            new InsightImpact(this.dataModel.getData())
        ];

        const gamesGrid = document.querySelector('.games-grid');
        gamesGrid.innerHTML = '';

        this.games.forEach(game => {
            const card = this.createGameCard(game);
            gamesGrid.appendChild(card);
        });
    }

    createGameCard(game) {
        const template = document.getElementById('gameCardTemplate');
        const card = template.content.cloneNode(true);
        
        const gameCard = card.querySelector('.game-card');
        const gameIcon = card.querySelector('.game-icon');
        const gameTitle = card.querySelector('.game-title');
        const gameDescription = card.querySelector('.game-description');
        const playButton = card.querySelector('.play-button');

        gameIcon.style.backgroundImage = `url(assets/images/${game.icon})`;
        gameTitle.textContent = game.name;
        gameDescription.textContent = game.description;
        
        playButton.addEventListener('click', () => this.startGame(game));

        return gameCard;
    }

    async startGame(game) {
        this.currentGame = game;
        this.showProgress();
        this.updateProgress(0);
        
        try {
            const result = await game.play();
            this.dataModel.setData(result);
            this.historyManager.push(this.dataModel.getData(), {
                summary: `Played ${game.name}`,
                game: game.name
            });
            this.updateProgress(100);
            this.showResults();
            this.updateHistoryButtons();
            this.renderTimeline();
            this.saveProgress();
        } catch (error) {
            this.showError('Error in game: ' + error.message);
        }
    }

    updateProgress(percentage) {
        this.progress = percentage;
        this.progressFill.style.setProperty('--progress', `${percentage}%`);
        this.completionPercentage.textContent = `${percentage}%`;
        this.currentGameName.textContent = this.currentGame ? this.currentGame.name : '-';
    }

    showGames() {
        this.gamesSection.style.display = 'block';
        this.progressSection.style.display = 'none';
        this.resultsSection.style.display = 'none';
    }

    showProgress() {
        this.progressSection.style.display = 'block';
        this.resultsSection.style.display = 'none';
    }

    showResults() {
        this.resultsSection.style.display = 'block';
        this.updatePreviewTable();
    }

    updatePreviewTable() {
        const data = this.dataModel.getData();
        if (!data || !data.length) return;

        const headers = Object.keys(data[0]);
        let tableHTML = '<table><thead><tr>';
        
        headers.forEach(header => {
            tableHTML += `<th>${header}</th>`;
        });
        
        tableHTML += '</tr></thead><tbody>';
        
        data.slice(0, 5).forEach(row => {
            tableHTML += '<tr>';
            headers.forEach(header => {
                tableHTML += `<td>${row[header]}</td>`;
            });
            tableHTML += '</tr>';
        });
        
        tableHTML += '</tbody></table>';
        this.previewTable.innerHTML = tableHTML;
    }

    exportData(format) {
        const data = this.dataModel.getData();
        if (!data) return;

        let content, mimeType, filename;
        
        if (format === 'excel') {
            const worksheet = XLSX.utils.json_to_sheet(data);
            const workbook = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(workbook, worksheet, 'Processed Data');
            content = XLSX.write(workbook, { bookType: 'xlsx', type: 'binary' });
            mimeType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
            filename = 'processed_data.xlsx';
        } else {
            content = Papa.unparse(data);
            mimeType = 'text/csv';
            filename = 'processed_data.csv';
        }

        const blob = new Blob([content], { type: mimeType });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        URL.revokeObjectURL(url);
    }

    shakeMagicBall() {
        this.magicBall.classList.add('shaking');
        setTimeout(() => {
            this.magicBall.classList.remove('shaking');
            this.showRandomResponse();
        }, 500);
    }

    showRandomResponse() {
        const responses = [
            "Your data is ready for transformation!",
            "Let's dive into the numbers!",
            "Time to make some waves!",
            "Your data is full of possibilities!",
            "Ready to explore the depths?",
            "Let's make your data shine!",
            "Time to unlock the secrets!",
            "Your data is calling for adventure!"
        ];
        
        this.responseText.textContent = responses[Math.floor(Math.random() * responses.length)];
    }

    showLoading() {
        // Implement loading state
    }

    hideLoading() {
        // Hide loading state
    }

    showError(message) {
        // Implement error display
        console.error(message);
    }

    // Undo/Redo for future UI integration
    undo() {
        const prev = this.historyManager.undo();
        if (prev) {
            this.dataModel.setData(prev);
            this.updatePreviewTable();
            this.renderTimeline();
            this.saveProgress();
        }
    }

    redo() {
        const next = this.historyManager.redo();
        if (next) {
            this.dataModel.setData(next);
            this.updatePreviewTable();
            this.renderTimeline();
            this.saveProgress();
        }
    }

    updateHistoryButtons() {
        if (!this.undoButton || !this.redoButton) return;
        this.undoButton.disabled = !this.historyManager.canUndo();
        this.redoButton.disabled = !this.historyManager.canRedo();
    }

    renderTimeline() {
        if (!this.timelineContainer) return;
        const history = this.historyManager.getHistory();
        const currentIdx = this.historyManager.currentIndex;
        this.timelineContainer.innerHTML = '';
        history.forEach((entry, idx) => {
            if (idx > 0) {
                // Connector between nodes
                const connector = document.createElement('div');
                connector.className = 'timeline-connector';
                this.timelineContainer.appendChild(connector);
            }
            const node = document.createElement('div');
            node.className = 'timeline-node' + (idx === currentIdx ? ' current' : '');
            // Icon
            const iconDiv = document.createElement('div');
            iconDiv.className = 'timeline-icon';
            let iconFile = 'upload-icon.svg';
            if (entry.meta && entry.meta.game) {
                // Try to use the game icon if available
                const iconMap = {
                    'Data Diver': 'diver-icon.svg',
                    'Coral Classifier': 'classifier-icon.svg',
                    'Wave Weaver': 'weaver-icon.svg',
                    'Treasure Hunter': 'hunter-icon.svg',
                    'Current Calculator': 'calculator-icon.svg',
                    'Insight Impact': 'impact-icon.svg'
                };
                iconFile = iconMap[entry.meta.game] || 'upload-icon.svg';
            }
            iconDiv.style.backgroundImage = `url(assets/images/${iconFile})`;
            node.appendChild(iconDiv);
            // Summary
            const summaryDiv = document.createElement('div');
            summaryDiv.className = 'timeline-summary';
            summaryDiv.textContent = entry.meta?.summary || 'Change';
            node.appendChild(summaryDiv);
            // Timestamp
            const tsDiv = document.createElement('div');
            tsDiv.className = 'timeline-timestamp';
            tsDiv.textContent = entry.meta?.timestamp ? new Date(entry.meta.timestamp).toLocaleTimeString() : '';
            node.appendChild(tsDiv);
            // Click handler
            node.addEventListener('click', () => {
                this.historyManager.jumpTo(idx);
                this.dataModel.setData(this.historyManager.getCurrent());
                this.updatePreviewTable();
                this.updateHistoryButtons();
                this.renderTimeline();
            });
            this.timelineContainer.appendChild(node);
        });
    }

    saveProgress() {
        const saveObj = {
            data: this.dataModel.getData(),
            history: this.historyManager.history,
            currentIndex: this.historyManager.currentIndex
        };
        localStorage.setItem('dataplay-progress', JSON.stringify(saveObj));
    }

    loadProgress() {
        const saved = localStorage.getItem('dataplay-progress');
        if (saved) {
            try {
                const obj = JSON.parse(saved);
                if (obj.data && Array.isArray(obj.data)) {
                    this.dataModel.setData(obj.data);
                    this.historyManager = new HistoryManager();
                    this.historyManager.history = obj.history || [];
                    this.historyManager.currentIndex = obj.currentIndex || 0;
                    this.initializeGames();
                    this.showGames();
                    this.updateHistoryButtons();
                    this.renderTimeline();
                    alert('Resumed your previous session!');
                }
            } catch (e) { localStorage.removeItem('dataplay-progress'); }
        }
    }

    clearProgress() {
        if (confirm('Are you sure you want to reset and upload new data? This will erase your current progress.')) {
            localStorage.removeItem('dataplay-progress');
            location.reload();
        }
    }
}

// Initialize the portal when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.portal = new DataPlayPortal();
}); 