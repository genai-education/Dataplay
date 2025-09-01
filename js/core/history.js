class HistoryManager {
    constructor(initialState) {
        this.history = [];
        this.currentIndex = -1;
        if (initialState) {
            this.push(initialState, { summary: 'Initial state', game: null });
        }
    }

    push(data, meta = {}) {
        // Remove any redo states
        if (this.currentIndex < this.history.length - 1) {
            this.history = this.history.slice(0, this.currentIndex + 1);
        }
        this.history.push({
            data: JSON.parse(JSON.stringify(data)),
            meta: {
                ...meta,
                timestamp: new Date().toISOString(),
            },
        });
        this.currentIndex = this.history.length - 1;
    }

    canUndo() {
        return this.currentIndex > 0;
    }

    canRedo() {
        return this.currentIndex < this.history.length - 1;
    }

    undo() {
        if (this.canUndo()) {
            this.currentIndex--;
            return this.getCurrent();
        }
        return null;
    }

    redo() {
        if (this.canRedo()) {
            this.currentIndex++;
            return this.getCurrent();
        }
        return null;
    }

    jumpTo(index) {
        if (index >= 0 && index < this.history.length) {
            this.currentIndex = index;
            return this.getCurrent();
        }
        return null;
    }

    getCurrent() {
        return this.history[this.currentIndex]?.data || null;
    }

    getCurrentMeta() {
        return this.history[this.currentIndex]?.meta || null;
    }

    getHistory() {
        return this.history.map((entry, idx) => ({
            index: idx,
            meta: entry.meta,
        }));
    }

    getDiff(indexA, indexB) {
        // For now, just return the two states; diffing can be improved later
        if (
            indexA >= 0 && indexA < this.history.length &&
            indexB >= 0 && indexB < this.history.length
        ) {
            return {
                from: this.history[indexA].data,
                to: this.history[indexB].data,
            };
        }
        return null;
    }
}

if (typeof window !== 'undefined') {
    window.HistoryManager = HistoryManager;
} 