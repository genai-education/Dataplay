class DataModel {
    constructor(initialData = []) {
        this.setData(initialData);
    }

    setData(data) {
        this.data = Array.isArray(data) ? data.map(row => ({ ...row })) : [];
        this.columns = this.data.length > 0 ? Object.keys(this.data[0]) : [];
    }

    getData() {
        return this.data.map(row => ({ ...row }));
    }

    getColumns() {
        return [...this.columns];
    }

    updateCell(rowIdx, col, value) {
        if (this.data[rowIdx] && this.columns.includes(col)) {
            this.data[rowIdx][col] = value;
        }
    }

    addRow(row) {
        this.data.push({ ...row });
        this.columns = Object.keys({ ...this.data[0], ...row });
    }

    addColumn(col, defaultValue = '') {
        this.columns.push(col);
        this.data.forEach(row => {
            if (!(col in row)) row[col] = defaultValue;
        });
    }

    removeRow(rowIdx) {
        this.data.splice(rowIdx, 1);
    }

    removeColumn(col) {
        this.columns = this.columns.filter(c => c !== col);
        this.data.forEach(row => {
            delete row[col];
        });
    }
}

// Export for use in main app
if (typeof window !== 'undefined') {
    window.DataModel = DataModel;
} 