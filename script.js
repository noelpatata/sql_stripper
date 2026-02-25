let count = 0;

function clearAll() {
    document.getElementById('stackContainer').innerHTML = "";
    count = 0;
}

function processSQL() {
    const input = document.getElementById('sqlInput').value.trim();
    if (!input) return;

    const start = input.match(/INSERT INTO/i);
    if (!start) {
        alert("Statement 'INSERT INTO' not detected.");
        return;
    }

    let cleanSql = input.substring(start.index).trim().replace(/"$/, '');

    const colsMatch = cleanSql.match(/\((.*?)\)/);
    const cols = colsMatch ? colsMatch[1].split(',').map(s => s.trim()) : [];

    const selectRegex = /SELECT\s+([\s\S]*?)(?=\s+WHERE|$)/i;
    const valsMatch = cleanSql.match(selectRegex);
    const vals = valsMatch ? splitSqlValues(valsMatch[1].trim()) : [];

    count++;
    addCard(count, cols, vals);
    document.getElementById('sqlInput').value = "";
}

function splitSqlValues(str) {
    let res = [], curr = "", p = 0, q = false;
    for (let i = 0; i < str.length; i++) {
        let c = str[i];
        if (c === "'" && str[i - 1] !== "\\") q = !q;
        if (!q) {
            if (c === "(") p++;
            if (c === ")") p--;
        }
        if (c === "," && !q && p === 0) {
            res.push(curr.trim());
            curr = "";
        } else {
            curr += c;
        }
    }
    res.push(curr.trim());
    return res.map(v => v.replace(/^'|'$/g, '').replace(/''/g, "'"));
}

function addCard(id, cols, vals) {
    const container = document.getElementById('stackContainer');
    const card = document.createElement('div');
    card.className = 'analysis-card';

    const mismatch = cols.length !== vals.length;
    const max = Math.max(cols.length, vals.length);

    let rows = "";
    for (let i = 0; i < max; i++) {
        rows += `<tr>
            <td title="${cols[i] || ''}">${cols[i] || '-'}</td>
            <td class="${!vals[i] ? 'error-cell' : ''}">${vals[i] || 'MISSING'}</td>
        </tr>`;
    }

    card.innerHTML = `
        <div class="card-header">
            <span><strong>Analysis #${id}</strong> ${mismatch ? '<span class="warning">⚠️ Mismatch</span>' : ''}</span>
            <button onclick="this.closest('.analysis-card').remove()" style="color:#ef4444; background:none; border:none; cursor:pointer">✖</button>
        </div>
        <div class="table-wrapper">
            <table>
                <thead><tr><th>Column</th><th>Value</th></tr></thead>
                <tbody>${rows}</tbody>
            </table>
        </div>
    `;
    container.appendChild(card);
    container.scrollLeft = container.scrollWidth;
}
