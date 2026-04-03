// Amor Medical EMR - Full Application Logic
// Built by Ashley 🌿 for Dr. Roger Gonzalez

// ==================== INITIALIZATION ====================
document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initSidebars();
    initPatientList();
    initChartTabs();
    initCategoryToggles();
    initFilterButtons();
    initCharts();
    registerServiceWorker();
});

// ==================== SAMPLE DATA ====================
const patients = [
    { id: 'maria-santos', name: 'Maria Santos', dob: '05/12/1965', age: 58, sex: 'F', mrn: '100234', condition: 'diabetes', phone: '(305) 555-0142', lastVisit: '3/10/26', nextAppt: 'Today 9:00 AM', a1c: '9.8%', status: 'critical' },
    { id: 'james-chen', name: 'James Chen', dob: '08/23/1972', age: 53, sex: 'M', mrn: '100456', condition: 'thyroid', phone: '(305) 555-0189', lastVisit: '2/28/26', nextAppt: 'Today 9:30 AM', tsh: '0.15', status: 'warning' },
    { id: 'ana-rodriguez', name: 'Ana Rodriguez', dob: '11/05/1990', age: 35, sex: 'F', mrn: '100789', condition: 'pcos', phone: '(305) 555-0234', lastVisit: 'New', nextAppt: 'Today 10:00 AM', status: 'new' },
    { id: 'robert-kim', name: 'Robert Kim', dob: '02/14/1958', age: 68, sex: 'M', mrn: '100567', condition: 'osteo', phone: '(305) 555-0167', lastVisit: '1/15/26', nextAppt: 'Today 10:45 AM', dexa: 'T-score -2.8', status: 'normal' },
    { id: 'lisa-johnson', name: 'Lisa Johnson', dob: '07/30/1975', age: 50, sex: 'F', mrn: '100345', condition: 'other', phone: '(305) 555-0198', lastVisit: '2/20/26', nextAppt: 'Today 11:30 AM', cortisol: '18.5', status: 'normal' },
    { id: 'david-martinez', name: 'David Martinez', dob: '03/18/1968', age: 58, sex: 'M', mrn: '100678', condition: 'diabetes', phone: '(305) 555-0276', lastVisit: '2/25/26', nextAppt: 'Today 1:00 PM', a1c: '7.4%', status: 'normal' },
    { id: 'susan-lee', name: 'Susan Lee', dob: '09/22/1980', age: 45, sex: 'F', mrn: '100890', condition: 'thyroid', phone: '(305) 555-0312', lastVisit: '3/8/26', nextAppt: 'Today 2:00 PM', tsh: '1.8', status: 'normal' },
    { id: 'michael-brown', name: 'Michael Brown', dob: '12/01/1955', age: 70, sex: 'M', mrn: '100901', condition: 'other', phone: '(305) 555-0345', lastVisit: '1/30/26', nextAppt: 'Today 3:00 PM', status: 'normal' },
    { id: 'jennifer-white', name: 'Jennifer White', dob: '04/15/1985', age: 40, sex: 'F', mrn: '101002', condition: 'diabetes', phone: '(305) 555-0389', lastVisit: '3/5/26', nextAppt: '3/30/26', a1c: '6.8%', status: 'normal' },
    { id: 'william-garcia', name: 'William Garcia', dob: '06/28/1962', age: 63, sex: 'M', mrn: '101103', condition: 'diabetes', phone: '(305) 555-0421', lastVisit: '2/18/26', nextAppt: '4/2/26', a1c: '7.1%', status: 'normal' },
];

let currentPatient = null;

// ==================== NAVIGATION ====================
function initNavigation() {
    const navItems = document.querySelectorAll('.nav-item[data-view]');
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            const viewId = item.dataset.view;
            showView(viewId);
            
            navItems.forEach(n => n.classList.remove('active'));
            item.classList.add('active');
            
            closeSidebars();
        });
    });
}

function showView(viewId) {
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    const view = document.getElementById(`view-${viewId}`);
    if (view) {
        view.classList.add('active');
        
        // Initialize view-specific content
        if (viewId === 'reports') {
            initReportCharts();
        }
    }
}

// ==================== SIDEBARS ====================
function initSidebars() {
    const leftSidebar = document.getElementById('leftSidebar');
    const overlay = document.getElementById('overlay');
    
    document.getElementById('toggleLeft')?.addEventListener('click', () => {
        leftSidebar.classList.add('open');
        overlay.classList.add('visible');
    });
    
    document.getElementById('closeLeft')?.addEventListener('click', closeSidebars);
    overlay?.addEventListener('click', closeSidebars);
}

function closeSidebars() {
    document.getElementById('leftSidebar')?.classList.remove('open');
    document.getElementById('overlay')?.classList.remove('visible');
}

// ==================== PATIENT LIST ====================
function initPatientList() {
    renderPatientList(patients);
}

function renderPatientList(patientList) {
    const container = document.getElementById('patientList');
    if (!container) return;
    
    container.innerHTML = patientList.map(p => `
        <div class="patient-row" onclick="openPatientChart('${p.id}')">
            <div class="patient-avatar ${p.status}">${p.name.split(' ').map(n => n[0]).join('')}</div>
            <div class="patient-details">
                <div class="patient-name">${p.name}</div>
                <div class="patient-meta">${p.age}${p.sex} · MRN: ${p.mrn} · ${p.condition.toUpperCase()}</div>
            </div>
            <div class="patient-indicators">
                ${p.a1c ? `<span class="indicator ${p.status === 'critical' ? 'critical' : ''}">${p.a1c}</span>` : ''}
                ${p.tsh ? `<span class="indicator ${p.status === 'warning' ? 'warning' : ''}"}>TSH ${p.tsh}</span>` : ''}
                <span class="next-appt">${p.nextAppt}</span>
            </div>
            <span class="patient-arrow">→</span>
        </div>
    `).join('');
}

function filterPatients() {
    const search = document.getElementById('patientSearch')?.value.toLowerCase() || '';
    const filtered = patients.filter(p => 
        p.name.toLowerCase().includes(search) || 
        p.mrn.includes(search) ||
        p.condition.toLowerCase().includes(search)
    );
    renderPatientList(filtered);
}

// ==================== PATIENT CHART ====================
function openPatientChart(patientId) {
    currentPatient = patients.find(p => p.id === patientId) || patients[0];
    
    // Update header
    document.getElementById('chartPatientName').textContent = currentPatient.name;
    document.getElementById('chartPatientMeta').textContent = 
        `DOB: ${currentPatient.dob} (${currentPatient.age}${currentPatient.sex}) · MRN: ${currentPatient.mrn}`;
    document.getElementById('chartPatientAvatar').textContent = 
        currentPatient.name.split(' ').map(n => n[0]).join('');
    
    showView('patient-chart');
    showChartTab('overview');
    
    // Initialize A1C chart for this patient
    setTimeout(() => initPatientCharts(), 100);
}

function openPatientFromSchedule(patientId) {
    openPatientChart(patientId);
}

function openPatientFromAlert(patientId) {
    openPatientChart(patientId);
}

// ==================== CHART TABS ====================
function initChartTabs() {
    document.querySelectorAll('.chart-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            const tabId = tab.dataset.tab;
            showChartTab(tabId);
        });
    });
}

function showChartTab(tabId) {
    document.querySelectorAll('.chart-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.chart-tab-content').forEach(c => c.classList.remove('active'));
    
    document.querySelector(`.chart-tab[data-tab="${tabId}"]`)?.classList.add('active');
    document.getElementById(`tab-${tabId}`)?.classList.add('active');
    
    // Initialize tab-specific charts
    if (tabId === 'vitals') {
        setTimeout(() => initWeightChart(), 100);
    } else if (tabId === 'labs') {
        setTimeout(() => initLabTrendChart(), 100);
    }
}

// ==================== CATEGORY TOGGLES (ENDOCALC) ====================
function initCategoryToggles() {
    // Categories handle their own toggle via onclick
}

function toggleCategory(element) {
    element.classList.toggle('collapsed');
    const content = element.querySelector('.category-content');
    const toggle = element.querySelector('.category-toggle');
    
    if (content.classList.contains('collapsed')) {
        content.classList.remove('collapsed');
        toggle.textContent = '▼';
    } else {
        content.classList.add('collapsed');
        toggle.textContent = '▶';
    }
}

function toggleLabPanel(header) {
    const panel = header.parentElement;
    const content = panel.querySelector('.panel-content');
    const toggle = panel.querySelector('.panel-toggle');
    
    content.classList.toggle('collapsed');
    toggle.textContent = content.classList.contains('collapsed') ? '▶' : '▼';
}

// ==================== FILTER BUTTONS ====================
function initFilterButtons() {
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const parent = btn.parentElement;
            parent.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            const filter = btn.dataset.filter;
            if (filter && filter !== 'all') {
                const filtered = patients.filter(p => p.condition === filter);
                renderPatientList(filtered);
            } else {
                renderPatientList(patients);
            }
        });
    });
}

// ==================== CALCULATORS ====================
function filterCalculators() {
    const search = document.getElementById('calcSearch')?.value.toLowerCase() || '';
    document.querySelectorAll('.calc-card').forEach(card => {
        const text = card.textContent.toLowerCase();
        card.style.display = text.includes(search) ? 'block' : 'none';
    });
}

function openCalculator(calcId) {
    const calculators = {
        'insulin-correction': {
            title: 'Insulin Correction Calculator',
            html: `
                <div class="calc-form">
                    <div class="form-group">
                        <label>Current Blood Glucose (mg/dL)</label>
                        <input type="number" id="calcBG" placeholder="180">
                    </div>
                    <div class="form-group">
                        <label>Target Blood Glucose (mg/dL)</label>
                        <input type="number" id="calcTarget" value="120">
                    </div>
                    <div class="form-group">
                        <label>Correction Factor (1 unit lowers BG by X mg/dL)</label>
                        <input type="number" id="calcCF" placeholder="50">
                    </div>
                    <button class="btn btn-primary" onclick="calculateInsulinCorrection()">Calculate</button>
                    <div class="calc-result" id="insulinResult"></div>
                </div>
            `
        },
        'a1c-avg': {
            title: 'A1C ↔ Average Glucose',
            html: `
                <div class="calc-form">
                    <h4>A1C to Average Glucose</h4>
                    <div class="form-group">
                        <label>A1C (%)</label>
                        <input type="number" step="0.1" id="calcA1C" placeholder="7.0" oninput="convertA1CtoAG()">
                    </div>
                    <div class="calc-result" id="a1cToAgResult"></div>
                    
                    <hr style="margin: 20px 0; border-color: #333;">
                    
                    <h4>Average Glucose to A1C</h4>
                    <div class="form-group">
                        <label>Average Glucose (mg/dL)</label>
                        <input type="number" id="calcAG" placeholder="154" oninput="convertAGtoA1C()">
                    </div>
                    <div class="calc-result" id="agToA1cResult"></div>
                </div>
            `
        },
        'bmi': {
            title: 'BMI Calculator',
            html: `
                <div class="calc-form">
                    <div class="form-group">
                        <label>Weight (lbs)</label>
                        <input type="number" id="calcWeight" placeholder="180">
                    </div>
                    <div class="form-group">
                        <label>Height (inches)</label>
                        <input type="number" id="calcHeight" placeholder="68">
                    </div>
                    <button class="btn btn-primary" onclick="calculateBMI()">Calculate</button>
                    <div class="calc-result" id="bmiResult"></div>
                </div>
            `
        },
        'tdd': {
            title: 'Total Daily Dose (TDD) Calculator',
            html: `
                <div class="calc-form">
                    <h4>Estimate TDD from Weight</h4>
                    <div class="form-group">
                        <label>Weight (kg)</label>
                        <input type="number" id="calcWeightKg" placeholder="80">
                    </div>
                    <div class="form-group">
                        <label>Insulin Sensitivity</label>
                        <select id="calcSensitivity">
                            <option value="0.3">Insulin Sensitive (0.3 U/kg)</option>
                            <option value="0.5" selected>Average (0.5 U/kg)</option>
                            <option value="0.7">Insulin Resistant (0.7 U/kg)</option>
                            <option value="1.0">Very Resistant (1.0 U/kg)</option>
                        </select>
                    </div>
                    <button class="btn btn-primary" onclick="calculateTDD()">Calculate</button>
                    <div class="calc-result" id="tddResult"></div>
                </div>
            `
        },
        'gfr': {
            title: 'eGFR Calculator (CKD-EPI)',
            html: `
                <div class="calc-form">
                    <div class="form-group">
                        <label>Serum Creatinine (mg/dL)</label>
                        <input type="number" step="0.01" id="calcCr" placeholder="1.0">
                    </div>
                    <div class="form-group">
                        <label>Age (years)</label>
                        <input type="number" id="calcAgeGFR" placeholder="55">
                    </div>
                    <div class="form-group">
                        <label>Sex</label>
                        <select id="calcSexGFR">
                            <option value="female">Female</option>
                            <option value="male">Male</option>
                        </select>
                    </div>
                    <button class="btn btn-primary" onclick="calculateGFR()">Calculate</button>
                    <div class="calc-result" id="gfrResult"></div>
                </div>
            `
        },
        'levo-dose': {
            title: 'Levothyroxine Dosing',
            html: `
                <div class="calc-form">
                    <div class="form-group">
                        <label>Weight (kg)</label>
                        <input type="number" id="calcWeightLevo" placeholder="70">
                    </div>
                    <div class="form-group">
                        <label>Clinical Scenario</label>
                        <select id="calcScenario">
                            <option value="1.6">Full Replacement (1.6 mcg/kg)</option>
                            <option value="1.0">Elderly/Cardiac (1.0 mcg/kg)</option>
                            <option value="2.0">Post-thyroidectomy (2.0 mcg/kg)</option>
                            <option value="0.5">Subclinical hypo (0.5 mcg/kg)</option>
                        </select>
                    </div>
                    <button class="btn btn-primary" onclick="calculateLevo()">Calculate</button>
                    <div class="calc-result" id="levoResult"></div>
                </div>
            `
        },
        'corrected-ca': {
            title: 'Corrected Calcium',
            html: `
                <div class="calc-form">
                    <div class="form-group">
                        <label>Total Calcium (mg/dL)</label>
                        <input type="number" step="0.1" id="calcCa" placeholder="8.5">
                    </div>
                    <div class="form-group">
                        <label>Albumin (g/dL)</label>
                        <input type="number" step="0.1" id="calcAlb" placeholder="3.0">
                    </div>
                    <button class="btn btn-primary" onclick="calculateCorrectedCa()">Calculate</button>
                    <div class="calc-result" id="caResult"></div>
                </div>
            `
        },
        'steroid-convert': {
            title: 'Steroid Converter',
            html: `
                <div class="calc-form">
                    <div class="form-group">
                        <label>Current Steroid</label>
                        <select id="calcFromSteroid">
                            <option value="hydrocortisone">Hydrocortisone</option>
                            <option value="prednisone">Prednisone</option>
                            <option value="methylpred">Methylprednisolone</option>
                            <option value="dexamethasone">Dexamethasone</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Dose (mg)</label>
                        <input type="number" id="calcSteroidDose" placeholder="20">
                    </div>
                    <button class="btn btn-primary" onclick="convertSteroids()">Convert</button>
                    <div class="calc-result" id="steroidResult"></div>
                </div>
            `
        }
    };
    
    const calc = calculators[calcId];
    if (calc) {
        document.getElementById('calcTitle').textContent = calc.title;
        document.getElementById('calculatorContent').innerHTML = calc.html;
        showView('calculator');
    } else {
        showToast('Calculator coming soon!', 'info');
    }
}

// Calculator Functions
function calculateInsulinCorrection() {
    const bg = parseFloat(document.getElementById('calcBG').value);
    const target = parseFloat(document.getElementById('calcTarget').value) || 120;
    const cf = parseFloat(document.getElementById('calcCF').value);
    
    if (!bg || !cf) {
        document.getElementById('insulinResult').innerHTML = '<p class="error">Please enter all values</p>';
        return;
    }
    
    const correction = (bg - target) / cf;
    const roundedCorrection = Math.max(0, Math.round(correction * 2) / 2);
    
    document.getElementById('insulinResult').innerHTML = `
        <div class="result-box">
            <h4>Correction Dose</h4>
            <p class="big-number">${roundedCorrection} units</p>
            <p class="result-detail">BG ${bg} → Target ${target} mg/dL</p>
            <p class="result-detail">Correction factor: 1:${cf}</p>
            ${bg < target ? '<p class="warning">⚠️ No correction needed - BG at or below target</p>' : ''}
        </div>
    `;
}

function convertA1CtoAG() {
    const a1c = parseFloat(document.getElementById('calcA1C').value);
    if (!a1c) return;
    
    const ag = (28.7 * a1c) - 46.7;
    document.getElementById('a1cToAgResult').innerHTML = `
        <div class="result-box">
            <p>Estimated Average Glucose: <strong>${ag.toFixed(0)} mg/dL</strong></p>
        </div>
    `;
}

function convertAGtoA1C() {
    const ag = parseFloat(document.getElementById('calcAG').value);
    if (!ag) return;
    
    const a1c = (ag + 46.7) / 28.7;
    document.getElementById('agToA1cResult').innerHTML = `
        <div class="result-box">
            <p>Estimated A1C: <strong>${a1c.toFixed(1)}%</strong></p>
        </div>
    `;
}

function calculateBMI() {
    const weight = parseFloat(document.getElementById('calcWeight').value);
    const height = parseFloat(document.getElementById('calcHeight').value);
    
    if (!weight || !height) {
        document.getElementById('bmiResult').innerHTML = '<p class="error">Please enter weight and height</p>';
        return;
    }
    
    const bmi = (weight / (height * height)) * 703;
    let category = '';
    let colorClass = '';
    
    if (bmi < 18.5) { category = 'Underweight'; colorClass = 'warning'; }
    else if (bmi < 25) { category = 'Normal'; colorClass = 'normal'; }
    else if (bmi < 30) { category = 'Overweight'; colorClass = 'warning'; }
    else if (bmi < 35) { category = 'Obesity Class I'; colorClass = 'high'; }
    else if (bmi < 40) { category = 'Obesity Class II'; colorClass = 'high'; }
    else { category = 'Obesity Class III'; colorClass = 'critical'; }
    
    document.getElementById('bmiResult').innerHTML = `
        <div class="result-box ${colorClass}">
            <h4>BMI</h4>
            <p class="big-number">${bmi.toFixed(1)}</p>
            <p class="result-detail">${category}</p>
        </div>
    `;
}

function calculateTDD() {
    const weight = parseFloat(document.getElementById('calcWeightKg').value);
    const factor = parseFloat(document.getElementById('calcSensitivity').value);
    
    if (!weight) {
        document.getElementById('tddResult').innerHTML = '<p class="error">Please enter weight</p>';
        return;
    }
    
    const tdd = weight * factor;
    const basal = tdd * 0.5;
    const bolus = tdd * 0.5;
    
    document.getElementById('tddResult').innerHTML = `
        <div class="result-box">
            <h4>Estimated TDD</h4>
            <p class="big-number">${tdd.toFixed(0)} units/day</p>
            <p class="result-detail">Basal: ~${basal.toFixed(0)} units (50%)</p>
            <p class="result-detail">Bolus: ~${bolus.toFixed(0)} units (50%)</p>
            <p class="result-detail">Carb ratio estimate: 1:${Math.round(500/tdd)}</p>
            <p class="result-detail">Correction factor estimate: 1:${Math.round(1800/tdd)}</p>
        </div>
    `;
}

function calculateGFR() {
    const cr = parseFloat(document.getElementById('calcCr').value);
    const age = parseFloat(document.getElementById('calcAgeGFR').value);
    const sex = document.getElementById('calcSexGFR').value;
    
    if (!cr || !age) {
        document.getElementById('gfrResult').innerHTML = '<p class="error">Please enter all values</p>';
        return;
    }
    
    // Simplified CKD-EPI
    let gfr;
    if (sex === 'female') {
        if (cr <= 0.7) {
            gfr = 144 * Math.pow(cr / 0.7, -0.329) * Math.pow(0.993, age);
        } else {
            gfr = 144 * Math.pow(cr / 0.7, -1.209) * Math.pow(0.993, age);
        }
    } else {
        if (cr <= 0.9) {
            gfr = 141 * Math.pow(cr / 0.9, -0.411) * Math.pow(0.993, age);
        } else {
            gfr = 141 * Math.pow(cr / 0.9, -1.209) * Math.pow(0.993, age);
        }
    }
    
    let stage = '';
    let colorClass = '';
    if (gfr >= 90) { stage = 'G1 - Normal'; colorClass = 'normal'; }
    else if (gfr >= 60) { stage = 'G2 - Mild decrease'; colorClass = 'normal'; }
    else if (gfr >= 45) { stage = 'G3a - Mild-Moderate'; colorClass = 'warning'; }
    else if (gfr >= 30) { stage = 'G3b - Moderate-Severe'; colorClass = 'warning'; }
    else if (gfr >= 15) { stage = 'G4 - Severe'; colorClass = 'high'; }
    else { stage = 'G5 - Kidney Failure'; colorClass = 'critical'; }
    
    document.getElementById('gfrResult').innerHTML = `
        <div class="result-box ${colorClass}">
            <h4>eGFR (CKD-EPI)</h4>
            <p class="big-number">${gfr.toFixed(0)} mL/min/1.73m²</p>
            <p class="result-detail">${stage}</p>
        </div>
    `;
}

function calculateLevo() {
    const weight = parseFloat(document.getElementById('calcWeightLevo').value);
    const factor = parseFloat(document.getElementById('calcScenario').value);
    
    if (!weight) {
        document.getElementById('levoResult').innerHTML = '<p class="error">Please enter weight</p>';
        return;
    }
    
    const dose = weight * factor;
    const availableDoses = [25, 50, 75, 88, 100, 112, 125, 137, 150, 175, 200];
    const closestDose = availableDoses.reduce((prev, curr) => 
        Math.abs(curr - dose) < Math.abs(prev - dose) ? curr : prev
    );
    
    document.getElementById('levoResult').innerHTML = `
        <div class="result-box">
            <h4>Levothyroxine Dose</h4>
            <p class="big-number">${closestDose} mcg daily</p>
            <p class="result-detail">Calculated: ${dose.toFixed(0)} mcg</p>
            <p class="result-detail">Nearest available tablet: ${closestDose} mcg</p>
        </div>
    `;
}

function calculateCorrectedCa() {
    const ca = parseFloat(document.getElementById('calcCa').value);
    const alb = parseFloat(document.getElementById('calcAlb').value);
    
    if (!ca || !alb) {
        document.getElementById('caResult').innerHTML = '<p class="error">Please enter all values</p>';
        return;
    }
    
    const corrected = ca + 0.8 * (4.0 - alb);
    let interpretation = '';
    let colorClass = 'normal';
    
    if (corrected < 8.5) { interpretation = 'Low (Hypocalcemia)'; colorClass = 'warning'; }
    else if (corrected <= 10.5) { interpretation = 'Normal'; }
    else { interpretation = 'High (Hypercalcemia)'; colorClass = 'high'; }
    
    document.getElementById('caResult').innerHTML = `
        <div class="result-box ${colorClass}">
            <h4>Corrected Calcium</h4>
            <p class="big-number">${corrected.toFixed(1)} mg/dL</p>
            <p class="result-detail">${interpretation}</p>
            <p class="result-detail">Formula: Ca + 0.8 × (4.0 - Albumin)</p>
        </div>
    `;
}

function convertSteroids() {
    const from = document.getElementById('calcFromSteroid').value;
    const dose = parseFloat(document.getElementById('calcSteroidDose').value);
    
    if (!dose) {
        document.getElementById('steroidResult').innerHTML = '<p class="error">Please enter dose</p>';
        return;
    }
    
    // Equivalencies relative to hydrocortisone 20mg
    const equivalencies = {
        hydrocortisone: 20,
        prednisone: 5,
        methylpred: 4,
        dexamethasone: 0.75
    };
    
    const hydroEquiv = dose * (20 / equivalencies[from]);
    
    const results = {
        'Hydrocortisone': (hydroEquiv).toFixed(1),
        'Prednisone': (hydroEquiv * 5 / 20).toFixed(1),
        'Methylprednisolone': (hydroEquiv * 4 / 20).toFixed(1),
        'Dexamethasone': (hydroEquiv * 0.75 / 20).toFixed(2)
    };
    
    document.getElementById('steroidResult').innerHTML = `
        <div class="result-box">
            <h4>Equivalent Doses</h4>
            ${Object.entries(results).map(([name, eq]) => 
                `<p class="result-detail">${name}: <strong>${eq} mg</strong></p>`
            ).join('')}
        </div>
    `;
}

// ==================== NOTE TEMPLATES ====================
function openTemplate(templateId) {
    document.getElementById('noteEditorTitle').textContent = getTemplateName(templateId);
    document.getElementById('noteEditorPatient').textContent = currentPatient ? 
        `${currentPatient.name} - ${getTemplateName(templateId)}` : 'Select a patient';
    
    // Pre-fill template
    const templates = getTemplateContent(templateId);
    document.getElementById('noteSubjective').value = templates.subjective || '';
    document.getElementById('noteObjective').value = templates.objective || '';
    document.getElementById('noteAssessment').value = templates.assessment || '';
    document.getElementById('notePlan').value = templates.plan || '';
    
    showView('note-editor');
}

function getTemplateName(id) {
    const names = {
        'new-patient-endo': 'New Patient - Endocrine',
        'diabetes-fu': 'Diabetes Follow-up',
        'thyroid-fu': 'Thyroid Follow-up',
        'pcos-visit': 'PCOS Visit',
        'osteoporosis-fu': 'Osteoporosis Follow-up',
        'phone-note': 'Phone Encounter',
        'lab-review': 'Lab Result Review',
        'refill-note': 'Medication Refill'
    };
    return names[id] || 'Clinical Note';
}

function getTemplateContent(id) {
    const templates = {
        'diabetes-fu': {
            subjective: 'Chief Complaint: Follow-up for Type 2 Diabetes Mellitus\n\nHPI: [Age] year old [M/F] presents for diabetes follow-up.\n- Current glucose control: \n- Hypoglycemic episodes: \n- Diet/exercise compliance: \n- Medication adherence: \n\nROS:\n- Constitutional: Denies fatigue, weight changes\n- Eyes: Denies vision changes\n- CV: Denies chest pain, palpitations\n- Neuro: Denies numbness/tingling in extremities',
            objective: 'Vitals: BP /  HR  Wt  lbs BMI \n\nGeneral: Alert, oriented, no acute distress\nHEENT: Normocephalic, atraumatic\nNeck: Supple, no thyromegaly\nCV: Regular rate and rhythm, no murmurs\nResp: Clear to auscultation bilaterally\nAbdomen: Soft, non-tender, non-distended\nExtremities: No edema, pulses intact bilaterally\nNeuro: Monofilament sensation intact, DTRs normal\nSkin: No ulcers or skin breakdown on feet\n\nLabs:\n- A1C: \n- Fasting glucose: \n- Creatinine/eGFR: ',
            assessment: '1. Type 2 Diabetes Mellitus - [controlled/uncontrolled]\n2. \n3. ',
            plan: '1. Diabetes:\n   - Continue/adjust current medications\n   - Diet and exercise counseling provided\n   - Recheck A1C in [3 months]\n\n2. Preventive care:\n   - Annual eye exam: [due/completed]\n   - Foot exam: performed today, no concerns\n   - Vaccinations: up to date\n\n3. Follow-up in [3 months]'
        },
        'thyroid-fu': {
            subjective: 'Chief Complaint: Follow-up for thyroid disorder\n\nHPI: [Age] year old [M/F] with history of [hypo/hyperthyroidism] on [medication].\n- Current symptoms: \n- Energy level: \n- Weight changes: \n- Temperature intolerance: \n- Palpitations: \n- Hair/skin changes: ',
            objective: 'Vitals: BP /  HR  Wt  lbs\n\nGeneral: Alert, no acute distress\nNeck: Thyroid [normal size/enlarged], [no nodules/nodules noted], non-tender\nCV: [Regular/irregular] rate and rhythm\nSkin: [Normal/dry/moist], [normal/delayed] capillary refill\nNeuro: [Normal/hyperactive/diminished] reflexes\n\nLabs:\n- TSH: \n- Free T4: \n- Free T3 (if applicable): ',
            assessment: '1. [Hypothyroidism/Hyperthyroidism] - [stable/worsening/improving]\n2. ',
            plan: '1. Thyroid:\n   - [Continue/adjust] [medication] [dose]\n   - Recheck TSH in [6-8 weeks/3 months]\n\n2. Follow-up in [X months]'
        }
    };
    return templates[id] || {};
}

function openNoteForPatient() {
    openTemplate('diabetes-fu');
}

function closeNoteEditor() {
    if (currentPatient) {
        showView('patient-chart');
    } else {
        showView('templates');
    }
}

function saveNoteDraft() {
    showToast('Draft saved', 'success');
}

function signNote() {
    showToast('Note signed and saved', 'success');
    closeNoteEditor();
}

// Quick insert functions
function insertVitals() {
    const vitals = 'Vitals: BP 132/82 HR 76 Wt 196 lbs BMI 33.6 Temp 98.6°F SpO2 98%';
    document.getElementById('noteObjective').value += '\n' + vitals;
}

function insertLabs() {
    const labs = 'Labs (3/20/26):\n- A1C: 9.8%\n- Fasting glucose: 186 mg/dL\n- Creatinine: 0.9 mg/dL\n- eGFR: 82 mL/min';
    document.getElementById('noteObjective').value += '\n' + labs;
}

function insertMeds() {
    const meds = 'Current Medications:\n1. Metformin 1000mg BID\n2. Ozempic 1mg weekly\n3. Lisinopril 20mg daily\n4. Atorvastatin 40mg QHS';
    document.getElementById('noteSubjective').value += '\n' + meds;
}

function insertDiagnoses() {
    const dx = 'Active Diagnoses:\n1. E11.65 - Type 2 DM with hyperglycemia\n2. E78.0 - Hyperlipidemia\n3. I10 - Essential hypertension';
    document.getElementById('noteAssessment').value = dx + '\n\n' + document.getElementById('noteAssessment').value;
}

function insertMacro(macroId) {
    const macros = {
        'dm-control': 'Patient reports good glycemic control with home glucose readings averaging 120-150 mg/dL fasting.',
        'thyroid-exam': 'Thyroid: Normal size, no nodules palpated, non-tender, moves with swallowing.',
        'foot-exam': 'Foot exam: No ulcers, calluses, or skin breakdown. Monofilament sensation intact at 4 sites bilaterally. Dorsalis pedis and posterior tibial pulses 2+ bilaterally.',
        'normal-pe': 'General: Alert, oriented, well-appearing, no acute distress\nHEENT: Normocephalic, PERRLA, TMs clear, oropharynx clear\nNeck: Supple, no LAD, thyroid normal\nCV: RRR, no murmurs/rubs/gallops\nLungs: CTAB, no wheezes/rhonchi\nAbdomen: Soft, NT/ND, +BS, no masses\nExtremities: No edema, pulses intact\nNeuro: A&O x3, CN II-XII intact, strength 5/5, sensation intact'
    };
    
    const macro = macros[macroId];
    if (macro) {
        // Insert at cursor or append to objective
        const objective = document.getElementById('noteObjective');
        objective.value += '\n' + macro;
        objective.focus();
    }
}

// ==================== PRESCRIBE ====================
function openPrescribeForPatient() {
    showView('prescribe');
    if (currentPatient) {
        document.getElementById('rxPatient').value = currentPatient.id;
    }
}

function sendPrescription() {
    const patient = document.getElementById('rxPatient').value;
    const med = document.getElementById('rxMedication').value;
    
    if (!patient || !med) {
        showToast('Please select patient and medication', 'error');
        return;
    }
    
    showToast('Prescription sent to pharmacy!', 'success');
}

// ==================== LABS ====================
function openLabOrder() {
    showView('labs');
    if (currentPatient) {
        document.getElementById('labPatient').value = currentPatient.id;
    }
}

function loadOrderSet() {
    const orderSet = document.getElementById('labOrderSet').value;
    const checkboxes = document.querySelectorAll('input[name="labs"]');
    
    // Clear all
    checkboxes.forEach(cb => cb.checked = false);
    
    const orderSets = {
        'dm-annual': ['a1c', 'fbg', 'cmp', 'lipid', 'uacr'],
        'dm-quarterly': ['a1c', 'fbg'],
        'thyroid-initial': ['tsh', 'ft4', 'ft3'],
        'thyroid-fu': ['tsh'],
        'lipids': ['lipid'],
        'cmp': ['cmp']
    };
    
    const labs = orderSets[orderSet] || [];
    labs.forEach(lab => {
        const cb = document.querySelector(`input[value="${lab}"]`);
        if (cb) cb.checked = true;
    });
}

function sendLabOrder() {
    const patient = document.getElementById('labPatient').value;
    const checkedLabs = document.querySelectorAll('input[name="labs"]:checked');
    
    if (!patient || checkedLabs.length === 0) {
        showToast('Please select patient and at least one test', 'error');
        return;
    }
    
    showToast('Lab order sent!', 'success');
}

// ==================== VITALS ====================
function saveVitals() {
    const sys = document.getElementById('vitalBpSys').value;
    const dia = document.getElementById('vitalBpDia').value;
    
    if (!sys || !dia) {
        showToast('Please enter blood pressure', 'error');
        return;
    }
    
    showToast('Vitals saved', 'success');
}

// ==================== NOTES EXPANSION ====================
function expandNote(noteCard) {
    const noteFull = noteCard.querySelector('.note-full');
    noteFull.classList.toggle('collapsed');
}

// ==================== APPOINTMENTS ====================
function newAppointment() {
    openModal('New Appointment', `
        <div class="form-group">
            <label>Patient</label>
            <select id="apptPatient">
                <option value="">Select patient...</option>
                ${patients.map(p => `<option value="${p.id}">${p.name}</option>`).join('')}
            </select>
        </div>
        <div class="form-group">
            <label>Date</label>
            <input type="date" id="apptDate">
        </div>
        <div class="form-group">
            <label>Time</label>
            <input type="time" id="apptTime">
        </div>
        <div class="form-group">
            <label>Visit Type</label>
            <select id="apptType">
                <option>New Patient Consult</option>
                <option>Diabetes Follow-up</option>
                <option>Thyroid Follow-up</option>
                <option>PCOS Visit</option>
                <option>Osteoporosis Review</option>
                <option>General Follow-up</option>
            </select>
        </div>
        <div class="form-group">
            <label>Duration</label>
            <select id="apptDuration">
                <option value="15">15 minutes</option>
                <option value="30" selected>30 minutes</option>
                <option value="45">45 minutes</option>
                <option value="60">60 minutes</option>
            </select>
        </div>
        <button class="btn btn-primary" onclick="saveAppointment()">Schedule Appointment</button>
    `);
}

function saveAppointment() {
    showToast('Appointment scheduled', 'success');
    closeModal();
}

function prevDay() {
    showToast('Previous day', 'info');
}

function nextDay() {
    showToast('Next day', 'info');
}

function goToToday() {
    showToast('Today', 'info');
}

// ==================== PATIENT ACTIONS ====================
function openNewPatient() {
    openModal('New Patient', `
        <div class="form-row">
            <div class="form-group">
                <label>First Name</label>
                <input type="text" id="newPatientFirst" placeholder="First name">
            </div>
            <div class="form-group">
                <label>Last Name</label>
                <input type="text" id="newPatientLast" placeholder="Last name">
            </div>
        </div>
        <div class="form-row">
            <div class="form-group">
                <label>Date of Birth</label>
                <input type="date" id="newPatientDOB">
            </div>
            <div class="form-group">
                <label>Sex</label>
                <select id="newPatientSex">
                    <option value="F">Female</option>
                    <option value="M">Male</option>
                </select>
            </div>
        </div>
        <div class="form-group">
            <label>Phone</label>
            <input type="tel" id="newPatientPhone" placeholder="(305) 555-0000">
        </div>
        <div class="form-group">
            <label>Email</label>
            <input type="email" id="newPatientEmail" placeholder="patient@email.com">
        </div>
        <div class="form-group">
            <label>Primary Condition</label>
            <select id="newPatientCondition">
                <option value="diabetes">Diabetes</option>
                <option value="thyroid">Thyroid</option>
                <option value="pcos">PCOS</option>
                <option value="osteo">Osteoporosis</option>
                <option value="other">Other</option>
            </select>
        </div>
        <div class="form-group">
            <label>Insurance</label>
            <input type="text" id="newPatientInsurance" placeholder="Insurance company">
        </div>
        <button class="btn btn-primary" onclick="saveNewPatient()">Create Patient</button>
    `);
}

function saveNewPatient() {
    const first = document.getElementById('newPatientFirst').value;
    const last = document.getElementById('newPatientLast').value;
    
    if (!first || !last) {
        showToast('Please enter patient name', 'error');
        return;
    }
    
    showToast(`Patient ${first} ${last} created`, 'success');
    closeModal();
}

function editDemographics() {
    showToast('Edit demographics', 'info');
}

function manageDiagnoses() {
    showToast('Manage diagnoses', 'info');
}

// ==================== INBOX ====================
function openInboxItem(itemId) {
    showToast('Opening inbox item...', 'info');
}

// ==================== BILLING ====================
function logTime() {
    const patient = document.getElementById('timePatient').value;
    const minutes = document.getElementById('timeMinutes').value;
    
    if (!patient || !minutes) {
        showToast('Please select patient and enter minutes', 'error');
        return;
    }
    
    showToast(`Logged ${minutes} minutes`, 'success');
}

// ==================== CHARTS ====================
let a1cChart, weightChart, labTrendChart, panelChart, revenueChart;

function initCharts() {
    // Dashboard charts initialized on load
}

function initPatientCharts() {
    const ctx = document.getElementById('a1cChart');
    if (!ctx) return;
    
    if (a1cChart) a1cChart.destroy();
    
    a1cChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Jun 25', 'Sep 25', 'Dec 25', 'Mar 26'],
            datasets: [{
                label: 'A1C %',
                data: [7.8, 7.5, 7.2, 9.8],
                borderColor: '#3b82f6',
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                fill: true,
                tension: 0.3
            }]
        },
        options: {
            responsive: true,
            plugins: { legend: { display: false } },
            scales: {
                y: { 
                    min: 5, 
                    max: 12,
                    grid: { color: '#333' },
                    ticks: { color: '#888' }
                },
                x: {
                    grid: { color: '#333' },
                    ticks: { color: '#888' }
                }
            }
        }
    });
}

function initWeightChart() {
    const ctx = document.getElementById('weightChart');
    if (!ctx) return;
    
    if (weightChart) weightChart.destroy();
    
    weightChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Jan', 'Feb', 'Mar'],
            datasets: [{
                label: 'Weight (lbs)',
                data: [188, 192, 198],
                borderColor: '#f59e0b',
                backgroundColor: 'rgba(245, 158, 11, 0.1)',
                fill: true,
                tension: 0.3
            }]
        },
        options: {
            responsive: true,
            plugins: { legend: { display: false } },
            scales: {
                y: { 
                    grid: { color: '#333' },
                    ticks: { color: '#888' }
                },
                x: {
                    grid: { color: '#333' },
                    ticks: { color: '#888' }
                }
            }
        }
    });
}

function initLabTrendChart() {
    const ctx = document.getElementById('labTrendChart');
    if (!ctx) return;
    
    if (labTrendChart) labTrendChart.destroy();
    
    labTrendChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Mar 25', 'Jun 25', 'Sep 25', 'Dec 25', 'Mar 26'],
            datasets: [{
                label: 'A1C %',
                data: [8.1, 7.8, 7.5, 7.2, 9.8],
                borderColor: '#ef4444',
                backgroundColor: 'rgba(239, 68, 68, 0.1)',
                fill: true,
                tension: 0.3
            }]
        },
        options: {
            responsive: true,
            plugins: { legend: { display: false } },
            scales: {
                y: { 
                    min: 5, 
                    max: 12,
                    grid: { color: '#333' },
                    ticks: { color: '#888' }
                },
                x: {
                    grid: { color: '#333' },
                    ticks: { color: '#888' }
                }
            }
        }
    });
}

function initReportCharts() {
    // Panel chart
    const panelCtx = document.getElementById('panelChart');
    if (panelCtx) {
        if (panelChart) panelChart.destroy();
        panelChart = new Chart(panelCtx, {
            type: 'doughnut',
            data: {
                labels: ['Diabetes', 'Thyroid', 'PCOS', 'Osteoporosis', 'Other'],
                datasets: [{
                    data: [42, 35, 18, 15, 17],
                    backgroundColor: ['#ef4444', '#3b82f6', '#a855f7', '#f59e0b', '#6b7280']
                }]
            },
            options: {
                responsive: true,
                plugins: { 
                    legend: { 
                        position: 'bottom',
                        labels: { color: '#888' }
                    } 
                }
            }
        });
    }
    
    // Revenue chart
    const revenueCtx = document.getElementById('revenueChart');
    if (revenueCtx) {
        if (revenueChart) revenueChart.destroy();
        revenueChart = new Chart(revenueCtx, {
            type: 'bar',
            data: {
                labels: ['Jan', 'Feb', 'Mar'],
                datasets: [{
                    label: 'Revenue ($)',
                    data: [11200, 10800, 12450],
                    backgroundColor: '#10b981'
                }]
            },
            options: {
                responsive: true,
                plugins: { legend: { display: false } },
                scales: {
                    y: { 
                        grid: { color: '#333' },
                        ticks: { color: '#888' }
                    },
                    x: {
                        grid: { color: '#333' },
                        ticks: { color: '#888' }
                    }
                }
            }
        });
    }
}

// ==================== MODAL ====================
function openModal(title, content) {
    document.getElementById('modalTitle').textContent = title;
    document.getElementById('modalContent').innerHTML = content;
    document.getElementById('modalOverlay').classList.add('visible');
}

function closeModal() {
    document.getElementById('modalOverlay').classList.remove('visible');
}

// ==================== TOAST NOTIFICATIONS ====================
function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    container.appendChild(toast);
    
    setTimeout(() => toast.classList.add('visible'), 10);
    setTimeout(() => {
        toast.classList.remove('visible');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// ==================== SERVICE WORKER ====================
function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('service-worker.js')
            .then(() => console.log('SW registered'))
            .catch(err => console.log('SW registration failed:', err));
    }
}

// ==================== MISC FUNCTIONS ====================
function viewDocument(docId) {
    showToast('Opening document...', 'info');
}

function uploadDocument() {
    showToast('Upload document', 'info');
}

function scanDocument() {
    showToast('Scan document', 'info');
}

function refillMedication() {
    showToast('Refill medication', 'info');
}

function refillMed(medId) {
    showToast(`Refill ${medId} sent`, 'success');
}

function discontinueMed(medId) {
    if (confirm('Discontinue this medication?')) {
        showToast(`${medId} discontinued`, 'warning');
    }
}

function checkPA(medId) {
    showToast('Checking prior auth status...', 'info');
}

function enterLabResults() {
    openModal('Enter Lab Results', `
        <div class="form-group">
            <label>Patient</label>
            <select>
                ${patients.map(p => `<option>${p.name}</option>`).join('')}
            </select>
        </div>
        <div class="form-group">
            <label>Lab Date</label>
            <input type="date">
        </div>
        <div class="form-group">
            <label>A1C (%)</label>
            <input type="number" step="0.1" placeholder="7.0">
        </div>
        <div class="form-group">
            <label>Fasting Glucose (mg/dL)</label>
            <input type="number" placeholder="100">
        </div>
        <button class="btn btn-primary" onclick="closeModal(); showToast('Results saved', 'success');">Save Results</button>
    `);
}
