// State Management
let stats = {
    totalRequests: 0,
    successfulRequests: 0,
    totalResponseTime: 0,
    lastStatus: '-',
    history: []
};

// Load stats from localStorage
function loadStats() {
    const saved = localStorage.getItem('kurmiTesterStats');
    if (saved) {
        stats = JSON.parse(saved);
        updateStatsDisplay();
        renderHistory();
    }
}

// Save stats to localStorage
function saveStats() {
    localStorage.setItem('kurmiTesterStats', JSON.stringify(stats));
}

// Check Kong Gateway Status
async function checkStatus() {
    const statusDot = document.getElementById('statusDot');
    const statusText = document.getElementById('statusText');
    
    try {
        const response = await fetch('/api/kurmi/version', {
            method: 'HEAD',
            headers: { 'apikey': document.getElementById('apiKey').value }
        });
        if (response.ok || response.status === 401) {
            statusDot.classList.add('online');
            statusDot.classList.remove('offline');
            statusText.textContent = 'Kong Online';
        } else {
            throw new Error('Kong not reachable');
        }
    } catch (error) {
        statusDot.classList.add('offline');
        statusDot.classList.remove('online');
        statusText.textContent = 'Kong Offline';
    }
}

// Format XML for display
function formatXML(xml) {
    const formatted = xml.replace(/</g, '\n<');
    return formatted.trim();
}

// Send Request
async function sendRequest(e) {
    e.preventDefault();
    
    const apiKey = document.getElementById('apiKey').value;
    const endpoint = document.getElementById('endpoint').value;
    const testBtn = document.getElementById('testBtn');
    const responseContainer = document.getElementById('responseContainer');
    const responseMeta = document.getElementById('responseMeta');
    
    // Disable button and show loading
    testBtn.disabled = true;
    testBtn.innerHTML = '<span class="btn-icon loading">⏳</span> Sending...';
    
    const startTime = Date.now();
    
    try {
        const response = await fetch(endpoint, {
            method: 'GET',
            headers: {
                'apikey': apiKey
            }
        });
        
        const responseTime = Date.now() - startTime;
        const responseText = await response.text();
        const status = response.status;
        
        // Update stats
        stats.totalRequests++;
        if (status === 200) stats.successfulRequests++;
        stats.totalResponseTime += responseTime;
        stats.lastStatus = status;
        
        // Add to history
        stats.history.unshift({
            timestamp: new Date().toISOString(),
            status: status,
            responseTime: responseTime,
            endpoint: endpoint
        });
        
        // Keep only last 20 requests in history
        if (stats.history.length > 20) {
            stats.history = stats.history.slice(0, 20);
        }
        
        // Update displays
        updateStatsDisplay();
        renderHistory();
        saveStats();
        
        // Display response
        const isSuccess = status >= 200 && status < 300;
        responseMeta.innerHTML = `
            <div class="meta-badge ${isSuccess ? 'success' : 'error'}">
                ${status} ${response.statusText}
            </div>
            <div class="meta-badge success">
                ${responseTime}ms
            </div>
        `;
        
        if (isSuccess) {
            const formattedXML = formatXML(responseText);
            responseContainer.innerHTML = `
                <div class="response-content xml">${escapeHtml(formattedXML)}</div>
            `;
        } else {
            responseContainer.innerHTML = `
                <div class="response-error">
                    <strong>Error ${status}:</strong> ${escapeHtml(responseText || 'No response body')}
                </div>
            `;
        }
        
    } catch (error) {
        stats.totalRequests++;
        stats.history.unshift({
            timestamp: new Date().toISOString(),
            status: 'ERR',
            responseTime: 0,
            endpoint: endpoint,
            error: error.message
        });
        
        updateStatsDisplay();
        renderHistory();
        saveStats();
        
        responseContainer.innerHTML = `
            <div class="response-error">
                <strong>Request Failed:</strong><br>
                ${escapeHtml(error.message)}
            </div>
        `;
        responseMeta.innerHTML = `
            <div class="meta-badge error">ERROR</div>
        `;
    } finally {
        testBtn.disabled = false;
        testBtn.innerHTML = '<span class="btn-icon">🚀</span> Send Request';
    }
}

// Update Stats Display
function updateStatsDisplay() {
    document.getElementById('totalRequests').textContent = stats.totalRequests;
    
    const successRate = stats.totalRequests > 0 
        ? ((stats.successfulRequests / stats.totalRequests) * 100).toFixed(1) 
        : 0;
    document.getElementById('successRate').textContent = `${successRate}%`;
    
    const avgTime = stats.totalRequests > 0 
        ? Math.round(stats.totalResponseTime / stats.totalRequests) 
        : 0;
    document.getElementById('avgTime').textContent = `${avgTime}ms`;
    
    document.getElementById('lastStatus').textContent = stats.lastStatus;
}

// Render History
function renderHistory() {
    const historyContainer = document.getElementById('historyContainer');
    
    if (stats.history.length === 0) {
        historyContainer.innerHTML = `
            <div class="empty-state">
                <span class="empty-icon">📝</span>
                <p>Request history will appear here.</p>
            </div>
        `;
        return;
    }
    
    const historyHTML = stats.history.map(item => {
        const time = new Date(item.timestamp).toLocaleTimeString();
        const isSuccess = item.status >= 200 && item.status < 300;
        
        return `
            <div class="history-item">
                <div class="history-time">${time}</div>
                <div class="history-endpoint">${item.endpoint.split('?')[0]}</div>
                <div class="history-status ${isSuccess ? 'success' : 'error'}">
                    ${item.status}
                </div>
                <div class="history-time-value">${item.responseTime}ms</div>
            </div>
        `;
    }).join('');
    
    historyContainer.innerHTML = historyHTML;
}

// Clear History
function clearHistory() {
    if (confirm('Clear all request history?')) {
        stats = {
            totalRequests: 0,
            successfulRequests: 0,
            totalResponseTime: 0,
            lastStatus: '-',
            history: []
        };
        updateStatsDisplay();
        renderHistory();
        saveStats();
    }
}

// Escape HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadStats();
    checkStatus();
    
    // Check status every 30 seconds
    setInterval(checkStatus, 30000);
    
    // Event listeners
    document.getElementById('testForm').addEventListener('submit', sendRequest);
    document.getElementById('clearHistory').addEventListener('click', clearHistory);
});
