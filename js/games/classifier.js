class CoralClassifier {
    constructor(data) {
        this.data = data;
        this.name = 'Coral Classifier';
        this.description = 'Sort and categorize your data in this coral reef adventure';
        this.icon = 'classifier-icon.svg';
        this.container = null;
        this.selectedColumn = null;
        this.groups = {};
        this.personality = [
            "Welcome to the Coral Classifier! Let's bring order to the reef.",
            "Choose a column to organize and classify.",
            "Drag and drop similar items into groups.",
            "Great work! Let's create a new classification column.",
            "Classification complete! The reef is now organized!"
        ];
    }

    async play() {
        return new Promise((resolve) => {
            this.createGameInterface();
            this.showIntro(() => this.selectColumn(resolve));
        });
    }

    createGameInterface() {
        document.querySelectorAll('.classifier-game-overlay').forEach(el => el.remove());
        const overlay = document.createElement('div');
        overlay.className = 'classifier-game-overlay';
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
        gameContainer.className = 'game-container classifier-game';
        gameContainer.style.maxWidth = '700px';
        gameContainer.style.width = '95vw';
        gameContainer.style.maxHeight = '90vh';
        gameContainer.style.overflowY = 'auto';
        gameContainer.innerHTML = `
            <div class="game-header" style="text-align:center;">
                <h2 style="font-family:'Orbitron',sans-serif;font-size:2rem;color:#ff7043;letter-spacing:1px;">Coral Classifier</h2>
                <div class="classifier-message" style="margin: 1rem 0; font-family: 'Pacifico', cursive; color: #ff7043; font-size: 1.2rem;"></div>
            </div>
            <div class="classifier-content"></div>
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
        const el = this.gameContainer.querySelector('.classifier-message');
        if (el) el.textContent = `🐡 ${msg}`;
    }

    selectColumn(resolve) {
        this.setMessage(1);
        const content = this.gameContainer.querySelector('.classifier-content');
        const columns = Object.keys(this.data[0] || {});
        content.innerHTML = `<div style="margin-bottom:1rem;">Select a column to classify:</div>` +
            columns.map(col => `<button class="col-btn" style="margin:0.3rem 0.5rem; padding:0.7rem 1.2rem; border-radius:8px; border:none; background:#00e5ff; color:#121212; font-weight:bold; cursor:pointer;">${col}</button>`).join('');
        content.querySelectorAll('.col-btn').forEach(btn => {
            btn.onclick = () => {
                this.selectedColumn = btn.textContent;
                this.autoGroupValues();
                this.prepareGrouping(resolve);
            };
        });
    }

    autoGroupValues() {
        // Simple AI logic for initial grouping
        const values = [...new Set(this.data.map(row => row[this.selectedColumn]))].filter(v => v !== undefined && v !== null && v !== '');
        // Detect type: number, date, or text
        const isNumber = values.every(v => !isNaN(Number(v)));
        const isDate = values.every(v => !isNaN(Date.parse(v)));
        this.groups = {};
        if (isNumber) {
            // Group by range (quartiles)
            const nums = values.map(Number).sort((a, b) => a - b);
            const q1 = nums[Math.floor(nums.length / 3)];
            const q2 = nums[Math.floor(2 * nums.length / 3)];
            this.groups[`< ${q1}`] = nums.filter(n => n < q1).map(String);
            this.groups[`${q1} – ${q2}`] = nums.filter(n => n >= q1 && n < q2).map(String);
            this.groups[`≥ ${q2}`] = nums.filter(n => n >= q2).map(String);
        } else if (isDate) {
            // Group by year
            const years = [...new Set(values.map(v => new Date(v).getFullYear()))].sort();
            years.forEach(y => {
                this.groups[y] = values.filter(v => new Date(v).getFullYear() === y);
            });
        } else {
            // Text: group by similarity (simple, by first word or fuzzy match)
            const used = new Set();
            const groupLabels = [];
            values.forEach(val => {
                if (used.has(val)) return;
                // Try to find similar values (by first word or Levenshtein distance < 3)
                const firstWord = val.split(/\s+/)[0].toLowerCase();
                const group = [val];
                used.add(val);
                values.forEach(other => {
                    if (other !== val && !used.has(other)) {
                        const otherFirst = other.split(/\s+/)[0].toLowerCase();
                        if (firstWord === otherFirst || this.levenshtein(firstWord, otherFirst) < 3) {
                            group.push(other);
                            used.add(other);
                        }
                    }
                });
                // Find the most common word/phrase in the group for the label
                let label = this.suggestTextGroupLabel(group);
                // Ensure label is unique
                let baseLabel = label;
                let i = 2;
                while (groupLabels.includes(label)) {
                    label = `${baseLabel} (${i})`;
                    i++;
                }
                groupLabels.push(label);
                this.groups[label] = group;
            });
        }
    }

    suggestTextGroupLabel(group) {
        // Find the most common word or phrase in the group
        const wordCounts = {};
        group.forEach(val => {
            val.split(/\s+/).forEach(word => {
                const w = word.toLowerCase();
                if (!wordCounts[w]) wordCounts[w] = 0;
                wordCounts[w]++;
            });
        });
        // Get the most common word (ignore very short words)
        let best = Object.entries(wordCounts)
            .filter(([w]) => w.length > 2)
            .sort((a, b) => b[1] - a[1])[0];
        if (best && best[1] > 1) {
            // Capitalize
            return best[0].charAt(0).toUpperCase() + best[0].slice(1);
        }
        // Otherwise, use the most common prefix
        const prefixCounts = {};
        group.forEach(val => {
            const prefix = val.split(/\s+/).slice(0, 2).join(' ');
            if (!prefixCounts[prefix]) prefixCounts[prefix] = 0;
            prefixCounts[prefix]++;
        });
        best = Object.entries(prefixCounts).sort((a, b) => b[1] - a[1])[0];
        if (best && best[1] > 1) {
            return best[0];
        }
        // Fallback: use the first value or 'Other'
        return group[0] || 'Other';
    }

    // Levenshtein distance for fuzzy grouping
    levenshtein(a, b) {
        if (a.length === 0) return b.length;
        if (b.length === 0) return a.length;
        const matrix = [];
        for (let i = 0; i <= b.length; i++) matrix[i] = [i];
        for (let j = 0; j <= a.length; j++) matrix[0][j] = j;
        for (let i = 1; i <= b.length; i++) {
            for (let j = 1; j <= a.length; j++) {
                if (b.charAt(i - 1) === a.charAt(j - 1)) {
                    matrix[i][j] = matrix[i - 1][j - 1];
                } else {
                    matrix[i][j] = Math.min(
                        matrix[i - 1][j - 1] + 1,
                        matrix[i][j - 1] + 1,
                        matrix[i - 1][j] + 1
                    );
                }
            }
        }
        return matrix[b.length][a.length];
    }

    prepareGrouping(resolve) {
        this.setMessage(2);
        const content = this.gameContainer.querySelector('.classifier-content');
        const values = [...new Set(this.data.map(row => row[this.selectedColumn]))].filter(v => v !== undefined && v !== null && v !== '');
        this.groups = {};
        let groupCount = 2;
        for (let i = 1; i <= groupCount; i++) {
            this.groups[`Group ${i}`] = [];
        }
        content.innerHTML = `
            <div style="margin-bottom:1.2rem;text-align:center;font-size:1.1rem;color:#fff;font-family:'Roboto',sans-serif;">
                <span style="color:#ff7043;font-size:1.3rem;">🌊 Drag and drop similar items into groups.</span><br>
                <span style="font-size:1rem;">Drag values into groups:</span>
            </div>
            <div class="grouping-area" style="display:flex;gap:2.5rem;justify-content:center;flex-wrap:wrap;margin-bottom:1.5rem;"></div>
            <div style="display:flex;justify-content:center;gap:1.5rem;">
                <button class="add-group-btn" style="background:#ff7043;color:#fff;padding:0.7rem 1.5rem;border-radius:20px;border:none;font-size:1rem;box-shadow:0 2px 8px #ff704344;transition:background 0.2s;">Add Group</button>
                <button class="done-grouping-btn" style="background:#00e5ff;color:#121212;padding:0.7rem 1.5rem;border-radius:20px;border:none;font-size:1rem;box-shadow:0 2px 8px #00e5ff44;transition:background 0.2s;">Done</button>
            </div>
        `;
        const area = content.querySelector('.grouping-area');
        this.renderGroups(area, values);
        content.querySelector('.add-group-btn').onclick = () => {
            const newName = `Group ${Object.keys(this.groups).length + 1}`;
            this.groups[newName] = [];
            this.renderGroups(area, values);
        };
        content.querySelector('.done-grouping-btn').onclick = () => {
            this.createClassificationColumn(resolve);
        };
    }

    renderGroups(area, values) {
        area.innerHTML = '';
        // Render group boxes
        Object.keys(this.groups).forEach(group => {
            const box = document.createElement('div');
            box.className = 'group-box';
            box.style.background = 'rgba(0,229,255,0.10)';
            box.style.borderRadius = '16px';
            box.style.padding = '1.2rem 1rem 1.2rem 1rem';
            box.style.minWidth = '140px';
            box.style.marginBottom = '1.5rem';
            box.style.flex = '1 1 140px';
            box.style.boxShadow = '0 4px 16px #00e5ff22';
            box.style.transition = 'background 0.2s';
            // Editable label
            const labelDiv = document.createElement('div');
            labelDiv.style.fontWeight = 'bold';
            labelDiv.style.color = '#00e5ff';
            labelDiv.style.marginBottom = '0.7rem';
            labelDiv.style.fontSize = '1.1rem';
            labelDiv.style.display = 'flex';
            labelDiv.style.alignItems = 'center';
            labelDiv.style.justifyContent = 'space-between';
            // Editable input
            const labelInput = document.createElement('input');
            labelInput.type = 'text';
            labelInput.value = group;
            labelInput.style.background = 'transparent';
            labelInput.style.border = 'none';
            labelInput.style.color = '#00e5ff';
            labelInput.style.fontWeight = 'bold';
            labelInput.style.fontSize = '1.1rem';
            labelInput.style.width = (group.length + 2) + 'ch';
            labelInput.style.outline = 'none';
            labelInput.style.borderBottom = '1.5px solid #00e5ff44';
            labelInput.onchange = () => {
                // Rename group
                const newLabel = labelInput.value.trim() || group;
                if (newLabel !== group && !this.groups[newLabel]) {
                    this.groups[newLabel] = this.groups[group];
                    delete this.groups[group];
                    this.renderGroups(area, values);
                } else {
                    labelInput.value = group;
                }
            };
            labelInput.onblur = labelInput.onchange;
            labelDiv.appendChild(labelInput);
            // Count
            const countSpan = document.createElement('span');
            countSpan.textContent = `(${this.groups[group].length})`;
            countSpan.style.fontSize = '0.95rem';
            countSpan.style.marginLeft = '0.5rem';
            countSpan.style.color = '#18ffff';
            labelDiv.appendChild(countSpan);
            box.appendChild(labelDiv);
            // Values container
            const valuesDiv = document.createElement('div');
            valuesDiv.className = 'group-values';
            valuesDiv.setAttribute('data-group', group);
            valuesDiv.style.minHeight = '32px';
            this.groups[group].forEach(val => {
                const v = document.createElement('div');
                v.textContent = val;
                v.style.background = '#fff';
                v.style.color = '#00e5ff';
                v.style.borderRadius = '10px';
                v.style.padding = '0.4rem 0.9rem';
                v.style.margin = '0.3rem 0';
                v.style.fontWeight = 'bold';
                v.style.fontSize = '1rem';
                v.style.boxShadow = '0 2px 8px #00e5ff22';
                v.style.transition = 'background 0.2s, color 0.2s;';
                v.onmouseover = () => { v.style.background = '#00e5ff'; v.style.color = '#fff'; };
                v.onmouseout = () => { v.style.background = '#fff'; v.style.color = '#00e5ff'; };
                v.setAttribute('draggable', 'true');
                v.style.cursor = 'grab';
                v.ondragstart = (e) => {
                    try {
                        e.dataTransfer.setData('text/plain', JSON.stringify({ val, from: group }));
                    } catch (err) {
                        e.dataTransfer.setData('text', JSON.stringify({ val, from: group }));
                    }
                    v.style.opacity = '0.5';
                };
                v.ondragend = () => {
                    v.style.opacity = '1';
                };
                valuesDiv.appendChild(v);
            });
            // Allow drop
            valuesDiv.ondragover = (e) => { e.preventDefault(); box.style.background = 'rgba(0,229,255,0.18)'; };
            valuesDiv.ondragleave = () => { box.style.background = 'rgba(0,229,255,0.10)'; };
            valuesDiv.ondrop = (e) => {
                e.preventDefault();
                box.style.background = 'rgba(0,229,255,0.10)';
                let data;
                try {
                    data = JSON.parse(e.dataTransfer.getData('text/plain'));
                } catch {
                    data = JSON.parse(e.dataTransfer.getData('text'));
                }
                const { val, from } = data;
                if (from !== group && !this.groups[group].includes(val)) {
                    if (from !== 'ungrouped') {
                        this.groups[from] = this.groups[from].filter(x => x !== val);
                    }
                    this.groups[group].push(val);
                    this.renderGroups(area, values);
                }
            };
            box.appendChild(valuesDiv);
            area.appendChild(box);
        });
        // Render ungrouped values
        const ungrouped = values.filter(val => !Object.values(this.groups).flat().includes(val));
        if (ungrouped.length > 0) {
            const ungroupedBox = document.createElement('div');
            ungroupedBox.className = 'group-box';
            ungroupedBox.style.background = 'rgba(255,255,255,0.10)';
            ungroupedBox.style.borderRadius = '16px';
            ungroupedBox.style.padding = '1.2rem 1rem 1.2rem 1rem';
            ungroupedBox.style.minWidth = '140px';
            ungroupedBox.style.marginBottom = '1.5rem';
            ungroupedBox.style.flex = '1 1 140px';
            ungroupedBox.style.boxShadow = '0 4px 16px #ff704322';
            ungroupedBox.style.transition = 'background 0.2s';
            // Editable label for ungrouped
            const labelDiv = document.createElement('div');
            labelDiv.style.fontWeight = 'bold';
            labelDiv.style.color = '#ff7043';
            labelDiv.style.marginBottom = '0.7rem';
            labelDiv.style.fontSize = '1.1rem';
            labelDiv.textContent = `Ungrouped (${ungrouped.length})`;
            ungroupedBox.appendChild(labelDiv);
            const valuesDiv = document.createElement('div');
            valuesDiv.className = 'group-values';
            valuesDiv.setAttribute('data-group', 'ungrouped');
            valuesDiv.style.minHeight = '32px';
            ungrouped.forEach(val => {
                const v = document.createElement('div');
                v.textContent = val;
                v.style.background = '#ff7043';
                v.style.color = '#fff';
                v.style.borderRadius = '10px';
                v.style.padding = '0.4rem 0.9rem';
                v.style.margin = '0.3rem 0';
                v.style.fontWeight = 'bold';
                v.style.fontSize = '1rem';
                v.style.boxShadow = '0 2px 8px #ff704322';
                v.style.transition = 'background 0.2s, color 0.2s;';
                v.onmouseover = () => { v.style.background = '#fff'; v.style.color = '#ff7043'; };
                v.onmouseout = () => { v.style.background = '#ff7043'; v.style.color = '#fff'; };
                v.style.cursor = 'grab';
                v.setAttribute('draggable', 'true');
                v.ondragstart = (e) => {
                    try {
                        e.dataTransfer.setData('text/plain', JSON.stringify({ val, from: 'ungrouped' }));
                    } catch (err) {
                        e.dataTransfer.setData('text', JSON.stringify({ val, from: 'ungrouped' }));
                    }
                    v.style.opacity = '0.5';
                };
                v.ondragend = () => {
                    v.style.opacity = '1';
                };
                valuesDiv.appendChild(v);
            });
            // Allow drop to ungrouped
            valuesDiv.ondragover = (e) => { e.preventDefault(); ungroupedBox.style.background = 'rgba(255,255,255,0.15)'; };
            valuesDiv.ondragleave = () => { ungroupedBox.style.background = 'rgba(255,255,255,0.10)'; };
            valuesDiv.ondrop = (e) => {
                e.preventDefault();
                ungroupedBox.style.background = 'rgba(255,255,255,0.10)';
                let data;
                try {
                    data = JSON.parse(e.dataTransfer.getData('text/plain'));
                } catch {
                    data = JSON.parse(e.dataTransfer.getData('text'));
                }
                const { val, from } = data;
                if (from !== 'ungrouped') {
                    this.groups[from] = this.groups[from].filter(x => x !== val);
                    this.renderGroups(area, values);
                }
            };
            ungroupedBox.appendChild(valuesDiv);
            area.appendChild(ungroupedBox);
        }
    }

    createClassificationColumn(resolve) {
        this.setMessage(3);
        // Assign group names to each row
        const groupMap = {};
        Object.entries(this.groups).forEach(([group, vals]) => {
            vals.forEach(val => {
                groupMap[val] = group;
            });
        });
        const newCol = `${this.selectedColumn}_classified`;
        this.data.forEach(row => {
            row[newCol] = groupMap[row[this.selectedColumn]] || '';
        });
        setTimeout(() => this.showComplete(resolve, newCol), 1000);
    }

    showComplete(resolve, newCol) {
        this.setMessage(4);
        const content = this.gameContainer.querySelector('.classifier-content');
        content.innerHTML = `
            <div class="game-complete" style="text-align:center;">
                <h2 style="color:#ff7043;">Classification Complete!</h2>
                <p style="color:#fff;">A new column <b>${newCol}</b> has been added to your data!</p>
                <button class="complete-button" style="margin-top:1.5rem;">Finish</button>
            </div>
        `;
        content.querySelector('.complete-button').onclick = () => {
            this.container.remove();
            resolve(this.data);
        };
    }
} 