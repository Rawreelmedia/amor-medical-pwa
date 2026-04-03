// EndoCalc - Calculator Definitions
// Amor Medical - Clinical Lead: Dr. Michelle Lopez Baez
// 40 Evidence-Based Calculators

const calculators = {
    thyroid: [
        {
            id: 'levothyroxine',
            name: 'Levothyroxine Dosing',
            icon: '💊',
            desc: 'Initial & adjusted dosing',
            fields: [
                { id: 'weight', label: 'Weight', type: 'number', unit: 'kg' },
                { id: 'age', label: 'Age', type: 'number', unit: 'years' },
                { id: 'indication', label: 'Indication', type: 'select', options: [
                    { value: 'hypothyroid', label: 'Primary Hypothyroidism' },
                    { value: 'tsh_suppression', label: 'TSH Suppression (Cancer)' },
                    { value: 'subclinical', label: 'Subclinical Hypothyroidism' },
                    { value: 'post_thyroidectomy', label: 'Post-Thyroidectomy' }
                ]},
                { id: 'cardiac', label: 'Cardiac History', type: 'select', options: [
                    { value: 'none', label: 'No cardiac disease' },
                    { value: 'mild', label: 'Stable cardiac disease' },
                    { value: 'severe', label: 'Unstable/severe cardiac' }
                ]},
                { id: 'pregnancy', label: 'Pregnancy Status', type: 'select', options: [
                    { value: 'none', label: 'Not pregnant' },
                    { value: 'tri1', label: '1st Trimester (+25-30%)' },
                    { value: 'tri2', label: '2nd Trimester (+30-50%)' },
                    { value: 'tri3', label: '3rd Trimester (+50%)' }
                ]}
            ],
            calculate: (inputs) => {
                const { weight, age, indication, cardiac, pregnancy } = inputs;
                let dose, note;
                
                // Full replacement: 1.6 mcg/kg/day
                let fullDose = weight * 1.6;
                
                if (indication === 'tsh_suppression' || indication === 'post_thyroidectomy') {
                    dose = weight * 2.0;
                    note = 'TSH suppression requires ~2.0 mcg/kg/day. Target TSH <0.1 (high-risk) or 0.1-0.5 (intermediate).';
                } else if (indication === 'subclinical') {
                    dose = weight * 1.0;
                    note = 'Start lower for subclinical hypothyroidism. Recheck TSH in 6-8 weeks.';
                } else {
                    dose = fullDose;
                    note = 'Full replacement ~1.6 mcg/kg/day. Recheck TSH in 6-8 weeks.';
                }
                
                // Age adjustment
                if (age > 65) {
                    dose = dose * 0.75;
                    note += ' Reduced 25% for age >65.';
                } else if (age > 50) {
                    dose = dose * 0.9;
                    note += ' Slightly reduced for age >50.';
                }
                
                // Cardiac adjustment
                if (cardiac === 'severe') {
                    dose = 12.5;
                    note = '⚠️ Start 12.5-25 mcg with severe cardiac disease. Titrate by 12.5-25 mcg q4-6 weeks.';
                } else if (cardiac === 'mild') {
                    dose = dose * 0.5;
                    note += ' Start at 50% with cardiac history.';
                }
                
                // Pregnancy adjustment
                if (pregnancy !== 'none' && cardiac === 'none') {
                    const pregFactor = { tri1: 1.25, tri2: 1.4, tri3: 1.5 };
                    dose = dose * pregFactor[pregnancy];
                    note = `🤰 Pregnancy: Increase dose immediately. Monitor TSH q4 weeks 1st trimester, then q4-6 weeks. ${note}`;
                }
                
                // Round to available tablet
                const tablets = [25, 50, 75, 88, 100, 112, 125, 137, 150, 175, 200, 300];
                const closestDose = tablets.reduce((prev, curr) => 
                    Math.abs(curr - dose) < Math.abs(prev - dose) ? curr : prev
                );
                
                return {
                    value: `${closestDose} mcg daily`,
                    label: 'Recommended Starting Dose',
                    note: `${note} (Calculated: ${Math.round(dose)} mcg → rounded to ${closestDose} mcg tablet)`
                };
            }
        },
        {
            id: 'thyroid_cancer_risk',
            name: 'Thyroid Nodule Risk',
            icon: '🔬',
            desc: 'ACR TI-RADS scoring',
            fields: [
                { id: 'composition', label: 'Composition', type: 'select', options: [
                    { value: '0', label: 'Cystic or spongiform (0 pts)' },
                    { value: '1', label: 'Mixed cystic/solid (1 pt)' },
                    { value: '2', label: 'Solid or almost solid (2 pts)' }
                ]},
                { id: 'echogenicity', label: 'Echogenicity', type: 'select', options: [
                    { value: '0', label: 'Anechoic (0 pts)' },
                    { value: '1', label: 'Hyper/isoechoic (1 pt)' },
                    { value: '2', label: 'Hypoechoic (2 pts)' },
                    { value: '3', label: 'Very hypoechoic (3 pts)' }
                ]},
                { id: 'shape', label: 'Shape', type: 'select', options: [
                    { value: '0', label: 'Wider than tall (0 pts)' },
                    { value: '3', label: 'Taller than wide (3 pts)' }
                ]},
                { id: 'margin', label: 'Margin', type: 'select', options: [
                    { value: '0', label: 'Smooth or ill-defined (0 pts)' },
                    { value: '2', label: 'Lobulated/irregular (2 pts)' },
                    { value: '3', label: 'Extra-thyroidal extension (3 pts)' }
                ]},
                { id: 'echogenic_foci', label: 'Echogenic Foci', type: 'select', options: [
                    { value: '0', label: 'None or comet-tail (0 pts)' },
                    { value: '1', label: 'Macrocalcifications (1 pt)' },
                    { value: '2', label: 'Peripheral calcifications (2 pts)' },
                    { value: '3', label: 'Punctate echogenic foci (3 pts)' }
                ]}
            ],
            calculate: (inputs) => {
                const score = Object.values(inputs).reduce((sum, val) => sum + parseInt(val), 0);
                let category, recommendation, risk;
                
                if (score === 0) {
                    category = 'TR1 - Benign'; risk = '<2%';
                    recommendation = 'No FNA needed';
                } else if (score <= 2) {
                    category = 'TR2 - Not Suspicious'; risk = '<2%';
                    recommendation = 'No FNA needed';
                } else if (score === 3) {
                    category = 'TR3 - Mildly Suspicious'; risk = '5%';
                    recommendation = 'FNA if ≥2.5 cm, follow if ≥1.5 cm';
                } else if (score <= 6) {
                    category = 'TR4 - Moderately Suspicious'; risk = '5-20%';
                    recommendation = 'FNA if ≥1.5 cm, follow if ≥1 cm';
                } else {
                    category = 'TR5 - Highly Suspicious'; risk = '>20%';
                    recommendation = 'FNA if ≥1 cm, follow if ≥0.5 cm';
                }
                
                return {
                    value: category,
                    label: `Score: ${score} points | Malignancy risk: ${risk}`,
                    note: recommendation
                };
            }
        },
        {
            id: 'free_t4_index',
            name: 'Free T4 Index',
            icon: '📊',
            desc: 'FTI calculation',
            fields: [
                { id: 't4', label: 'Total T4', type: 'number', unit: 'mcg/dL' },
                { id: 't3ru', label: 'T3 Resin Uptake', type: 'number', unit: '%' }
            ],
            calculate: (inputs) => {
                const fti = (inputs.t4 * inputs.t3ru) / 100;
                let interpretation;
                
                if (fti < 1.5) interpretation = 'Low - suggests hypothyroidism';
                else if (fti > 4.5) interpretation = 'High - suggests hyperthyroidism';
                else interpretation = 'Normal range (1.5-4.5)';
                
                return {
                    value: fti.toFixed(1),
                    label: 'Free T4 Index',
                    note: interpretation
                };
            }
        },
        {
            id: 'methimazole_dosing',
            name: 'Methimazole Dosing',
            icon: '💊',
            desc: 'Hyperthyroidism treatment',
            fields: [
                { id: 'freet4', label: 'Free T4', type: 'number', unit: 'ng/dL' },
                { id: 'severity', label: 'Severity', type: 'select', options: [
                    { value: 'mild', label: 'Mild (FT4 1-1.5× ULN)' },
                    { value: 'moderate', label: 'Moderate (FT4 1.5-2× ULN)' },
                    { value: 'severe', label: 'Severe (FT4 >2× ULN)' }
                ]}
            ],
            calculate: (inputs) => {
                let dose;
                if (inputs.severity === 'mild') {
                    dose = '5-10';
                } else if (inputs.severity === 'moderate') {
                    dose = '10-20';
                } else {
                    dose = '20-40';
                }
                
                return {
                    value: `${dose} mg daily`,
                    label: 'Methimazole Starting Dose',
                    note: 'Can give once daily. Check CBC, LFTs at baseline. Monitor TFTs q4-6 weeks initially. ⚠️ Warn about agranulocytosis (fever, sore throat).'
                };
            }
        },
        {
            id: 'thyroid_pregnancy',
            name: 'Thyroid in Pregnancy',
            icon: '🤰',
            desc: 'TSH goals by trimester',
            fields: [
                { id: 'tsh', label: 'Current TSH', type: 'number', unit: 'mIU/L' },
                { id: 'trimester', label: 'Trimester', type: 'select', options: [
                    { value: '1', label: '1st Trimester' },
                    { value: '2', label: '2nd Trimester' },
                    { value: '3', label: '3rd Trimester' }
                ]},
                { id: 'tpoab', label: 'TPO Antibodies', type: 'select', options: [
                    { value: 'negative', label: 'Negative' },
                    { value: 'positive', label: 'Positive' }
                ]}
            ],
            calculate: (inputs) => {
                const goals = {
                    '1': { lower: 0.1, upper: 2.5 },
                    '2': { lower: 0.2, upper: 3.0 },
                    '3': { lower: 0.3, upper: 3.5 }
                };
                const goal = goals[inputs.trimester];
                let status, action;
                
                if (inputs.tsh < goal.lower) {
                    status = '⬇️ Low TSH';
                    action = inputs.trimester === '1' ? 
                        'May be physiologic (hCG effect). Check Free T4. If symptomatic hyperthyroidism, consider PTU.' :
                        'Evaluate for hyperthyroidism. Consider PTU (1st tri) or methimazole (2nd/3rd tri).';
                } else if (inputs.tsh > goal.upper) {
                    status = '⬆️ Elevated TSH';
                    action = 'Start or increase levothyroxine. Recheck TSH q4 weeks.';
                } else {
                    status = '✓ TSH at Goal';
                    action = 'Continue current dose. Monitor TSH q4-6 weeks.';
                }
                
                if (inputs.tpoab === 'positive') {
                    action += ' ⚠️ TPO+ increases miscarriage risk - treat if TSH >2.5.';
                }
                
                return {
                    value: status,
                    label: `Trimester ${inputs.trimester} Goal: TSH ${goal.lower}-${goal.upper}`,
                    note: action
                };
            }
        },
        {
            id: 'burch_wartofsky',
            name: 'Thyroid Storm Score',
            icon: '🌡️',
            desc: 'Burch-Wartofsky criteria',
            fields: [
                { id: 'temp', label: 'Temperature', type: 'select', options: [
                    { value: '0', label: '<99°F / <37.2°C (0)' },
                    { value: '5', label: '99-99.9°F (5)' },
                    { value: '10', label: '100-100.9°F (10)' },
                    { value: '15', label: '101-101.9°F (15)' },
                    { value: '20', label: '102-102.9°F (20)' },
                    { value: '25', label: '103-103.9°F (25)' },
                    { value: '30', label: '≥104°F (30)' }
                ]},
                { id: 'cns', label: 'CNS Effects', type: 'select', options: [
                    { value: '0', label: 'Absent (0)' },
                    { value: '10', label: 'Mild agitation (10)' },
                    { value: '20', label: 'Moderate: delirium, psychosis (20)' },
                    { value: '30', label: 'Severe: seizure, coma (30)' }
                ]},
                { id: 'gi', label: 'GI-Hepatic', type: 'select', options: [
                    { value: '0', label: 'Absent (0)' },
                    { value: '10', label: 'Moderate: diarrhea, nausea (10)' },
                    { value: '20', label: 'Severe: jaundice (20)' }
                ]},
                { id: 'hr', label: 'Heart Rate', type: 'select', options: [
                    { value: '0', label: '<90 (0)' },
                    { value: '5', label: '90-109 (5)' },
                    { value: '10', label: '110-119 (10)' },
                    { value: '15', label: '120-129 (15)' },
                    { value: '20', label: '130-139 (20)' },
                    { value: '25', label: '≥140 (25)' }
                ]},
                { id: 'chf', label: 'Heart Failure', type: 'select', options: [
                    { value: '0', label: 'Absent (0)' },
                    { value: '5', label: 'Mild: edema (5)' },
                    { value: '10', label: 'Moderate: rales (10)' },
                    { value: '15', label: 'Severe: pulmonary edema (15)' }
                ]},
                { id: 'afib', label: 'Atrial Fibrillation', type: 'select', options: [
                    { value: '0', label: 'Absent (0)' },
                    { value: '10', label: 'Present (10)' }
                ]},
                { id: 'precipitant', label: 'Precipitating Event', type: 'select', options: [
                    { value: '0', label: 'Absent (0)' },
                    { value: '10', label: 'Present (10)' }
                ]}
            ],
            calculate: (inputs) => {
                const score = Object.values(inputs).reduce((sum, val) => sum + parseInt(val), 0);
                let interpretation;
                
                if (score >= 45) {
                    interpretation = '🔴 THYROID STORM - Highly suggestive. ICU admission, aggressive treatment.';
                } else if (score >= 25) {
                    interpretation = '🟡 Impending Storm - High risk. Close monitoring, consider treatment.';
                } else {
                    interpretation = '🟢 Storm unlikely - but evaluate for uncomplicated thyrotoxicosis.';
                }
                
                return {
                    value: `${score} points`,
                    label: 'Burch-Wartofsky Score',
                    note: interpretation
                };
            }
        }
    ],
    
    diabetes: [
        {
            id: 'hba1c_avg',
            name: 'A1C to Average Glucose',
            icon: '🩸',
            desc: 'Convert A1C to eAG',
            fields: [
                { id: 'a1c', label: 'HbA1c', type: 'number', unit: '%' }
            ],
            calculate: (inputs) => {
                const eAG_mgdl = (28.7 * inputs.a1c) - 46.7;
                const eAG_mmol = eAG_mgdl / 18.0;
                
                return {
                    value: `${Math.round(eAG_mgdl)} mg/dL`,
                    label: 'Estimated Average Glucose',
                    note: `Also: ${eAG_mmol.toFixed(1)} mmol/L. Based on ADAG study: eAG = (28.7 × A1C) − 46.7`
                };
            }
        },
        {
            id: 'glucose_to_a1c',
            name: 'Average Glucose to A1C',
            icon: '📈',
            desc: 'Estimate A1C from glucose',
            fields: [
                { id: 'glucose', label: 'Average Glucose', type: 'number', unit: 'mg/dL' }
            ],
            calculate: (inputs) => {
                const a1c = (inputs.glucose + 46.7) / 28.7;
                return {
                    value: `${a1c.toFixed(1)}%`,
                    label: 'Estimated HbA1c',
                    note: 'Based on ADAG formula. Actual A1C may vary based on RBC lifespan, hemoglobin variants.'
                };
            }
        },
        {
            id: 'insulin_correction',
            name: 'Insulin Correction Factor',
            icon: '💉',
            desc: '1800/1500 rule',
            fields: [
                { id: 'tdd', label: 'Total Daily Dose', type: 'number', unit: 'units' },
                { id: 'type', label: 'Insulin Type', type: 'select', options: [
                    { value: 'rapid', label: 'Rapid-acting (1800 rule)' },
                    { value: 'regular', label: 'Regular insulin (1500 rule)' }
                ]}
            ],
            calculate: (inputs) => {
                const rule = inputs.type === 'rapid' ? 1800 : 1500;
                const cf = Math.round(rule / inputs.tdd);
                
                return {
                    value: `1:${cf}`,
                    label: 'Correction Factor',
                    note: `1 unit lowers glucose by ~${cf} mg/dL. Using ${rule} rule.`
                };
            }
        },
        {
            id: 'carb_ratio',
            name: 'Carb-to-Insulin Ratio',
            icon: '🍞',
            desc: '450/500 rule',
            fields: [
                { id: 'tdd', label: 'Total Daily Dose', type: 'number', unit: 'units' },
                { id: 'rule', label: 'Rule', type: 'select', options: [
                    { value: '500', label: '500 rule (standard)' },
                    { value: '450', label: '450 rule (insulin resistant)' }
                ]}
            ],
            calculate: (inputs) => {
                const ratio = Math.round(parseInt(inputs.rule) / inputs.tdd);
                return {
                    value: `1:${ratio}`,
                    label: 'Carb-to-Insulin Ratio',
                    note: `1 unit covers ~${ratio}g carbohydrates. Adjust based on response.`
                };
            }
        },
        {
            id: 'egfr',
            name: 'eGFR (CKD-EPI 2021)',
            icon: '🫘',
            desc: 'Kidney function',
            fields: [
                { id: 'creatinine', label: 'Creatinine', type: 'number', unit: 'mg/dL' },
                { id: 'age', label: 'Age', type: 'number', unit: 'years' },
                { id: 'sex', label: 'Sex', type: 'select', options: [
                    { value: 'female', label: 'Female' },
                    { value: 'male', label: 'Male' }
                ]}
            ],
            calculate: (inputs) => {
                const { creatinine, age, sex } = inputs;
                let egfr;
                
                // CKD-EPI 2021 (race-free)
                if (sex === 'female') {
                    if (creatinine <= 0.7) {
                        egfr = 142 * Math.pow(creatinine/0.7, -0.241) * Math.pow(0.9938, age);
                    } else {
                        egfr = 142 * Math.pow(creatinine/0.7, -1.2) * Math.pow(0.9938, age);
                    }
                } else {
                    if (creatinine <= 0.9) {
                        egfr = 142 * Math.pow(creatinine/0.9, -0.302) * Math.pow(0.9938, age);
                    } else {
                        egfr = 142 * Math.pow(creatinine/0.9, -1.2) * Math.pow(0.9938, age);
                    }
                }
                
                let stage, color;
                if (egfr >= 90) { stage = 'G1 - Normal'; color = '🟢'; }
                else if (egfr >= 60) { stage = 'G2 - Mildly decreased'; color = '🟢'; }
                else if (egfr >= 45) { stage = 'G3a - Mild-moderate'; color = '🟡'; }
                else if (egfr >= 30) { stage = 'G3b - Moderate-severe'; color = '🟠'; }
                else if (egfr >= 15) { stage = 'G4 - Severely decreased'; color = '🔴'; }
                else { stage = 'G5 - Kidney failure'; color = '🔴'; }
                
                return {
                    value: `${Math.round(egfr)} mL/min/1.73m²`,
                    label: 'eGFR (CKD-EPI 2021)',
                    note: `${color} CKD Stage: ${stage}`
                };
            }
        },
        {
            id: 'basal_insulin',
            name: 'Basal Insulin Start',
            icon: '🌙',
            desc: 'Initial basal dosing',
            fields: [
                { id: 'weight', label: 'Weight', type: 'number', unit: 'kg' },
                { id: 'a1c', label: 'A1C', type: 'number', unit: '%' },
                { id: 'type', label: 'Patient Type', type: 'select', options: [
                    { value: 'standard', label: 'Standard (0.1-0.2 U/kg)' },
                    { value: 'elderly', label: 'Elderly/Renal (0.1 U/kg)' },
                    { value: 'resistant', label: 'Insulin resistant (0.2-0.3 U/kg)' }
                ]}
            ],
            calculate: (inputs) => {
                let factor;
                if (inputs.type === 'elderly') factor = 0.1;
                else if (inputs.type === 'resistant') factor = 0.25;
                else factor = inputs.a1c > 9 ? 0.2 : 0.15;
                
                const dose = Math.round(inputs.weight * factor);
                const maxDose = Math.min(dose, 10); // Cap at 10U for safety start
                
                return {
                    value: `${maxDose} units`,
                    label: 'Starting Basal Dose',
                    note: `Start ${maxDose}U at bedtime. Titrate by 2U q3 days to target fasting 80-130 mg/dL. Consider fixed 10U start per ADA guidelines.`
                };
            }
        },
        {
            id: 'dka_fluids',
            name: 'DKA Fluid Calculator',
            icon: '💧',
            desc: 'Initial resuscitation',
            fields: [
                { id: 'weight', label: 'Weight', type: 'number', unit: 'kg' },
                { id: 'sodium', label: 'Sodium', type: 'number', unit: 'mEq/L' },
                { id: 'glucose', label: 'Glucose', type: 'number', unit: 'mg/dL' }
            ],
            calculate: (inputs) => {
                // Corrected sodium
                const corrNa = inputs.sodium + (1.6 * (inputs.glucose - 100) / 100);
                
                // Initial bolus
                const bolus = Math.round(inputs.weight * 15); // 15-20 mL/kg
                
                let fluid;
                if (corrNa < 135) fluid = 'NS (0.9% NaCl)';
                else fluid = '0.45% NaCl after initial NS bolus';
                
                return {
                    value: `${bolus} mL/hr`,
                    label: 'Initial Fluid Rate',
                    note: `Corrected Na: ${corrNa.toFixed(0)} mEq/L. Start NS 15-20 mL/kg bolus (~1-1.5L). Then ${fluid} at 250-500 mL/hr. Add D5 when glucose <200.`
                };
            }
        },
        {
            id: 'homa_ir',
            name: 'HOMA-IR',
            icon: '📉',
            desc: 'Insulin resistance index',
            fields: [
                { id: 'glucose', label: 'Fasting Glucose', type: 'number', unit: 'mg/dL' },
                { id: 'insulin', label: 'Fasting Insulin', type: 'number', unit: 'μU/mL' }
            ],
            calculate: (inputs) => {
                // HOMA-IR = (glucose × insulin) / 405
                const homa = (inputs.glucose * inputs.insulin) / 405;
                let interpretation;
                
                if (homa < 1.0) interpretation = '🟢 Normal insulin sensitivity';
                else if (homa < 2.0) interpretation = '🟡 Early insulin resistance';
                else if (homa < 3.0) interpretation = '🟠 Moderate insulin resistance';
                else interpretation = '🔴 Significant insulin resistance';
                
                return {
                    value: homa.toFixed(2),
                    label: 'HOMA-IR Score',
                    note: `${interpretation}. Values >2.5-3.0 suggest insulin resistance.`
                };
            }
        },
        {
            id: 'gmi',
            name: 'GMI (CGM to A1C)',
            icon: '📱',
            desc: 'Glucose Management Indicator',
            fields: [
                { id: 'meanGlucose', label: 'Mean CGM Glucose', type: 'number', unit: 'mg/dL' }
            ],
            calculate: (inputs) => {
                // GMI = 3.31 + 0.02392 × mean glucose (mg/dL)
                const gmi = 3.31 + (0.02392 * inputs.meanGlucose);
                
                return {
                    value: `${gmi.toFixed(1)}%`,
                    label: 'Glucose Management Indicator',
                    note: `GMI estimates A1C from CGM data. May differ from lab A1C due to glycation differences.`
                };
            }
        }
    ],
    
    bone: [
        {
            id: 'calcium_corrected',
            name: 'Corrected Calcium',
            icon: '🦴',
            desc: 'Adjust for albumin',
            fields: [
                { id: 'calcium', label: 'Total Calcium', type: 'number', unit: 'mg/dL' },
                { id: 'albumin', label: 'Albumin', type: 'number', unit: 'g/dL' }
            ],
            calculate: (inputs) => {
                const corrected = inputs.calcium + (0.8 * (4.0 - inputs.albumin));
                let interpretation;
                
                if (corrected < 8.5) interpretation = '⬇️ Hypocalcemia';
                else if (corrected > 10.5) interpretation = '⬆️ Hypercalcemia';
                else interpretation = '✓ Normal (8.5-10.5 mg/dL)';
                
                return {
                    value: `${corrected.toFixed(1)} mg/dL`,
                    label: 'Corrected Calcium',
                    note: `${interpretation}. Formula: Ca + 0.8 × (4.0 - albumin)`
                };
            }
        },
        {
            id: 'frax_simple',
            name: 'Fracture Risk Assessment',
            icon: '⚠️',
            desc: 'FRAX risk factors',
            fields: [
                { id: 'age', label: 'Age', type: 'number', unit: 'years' },
                { id: 'sex', label: 'Sex', type: 'select', options: [
                    { value: 'female', label: 'Female' },
                    { value: 'male', label: 'Male' }
                ]},
                { id: 'tscore', label: 'Femoral Neck T-score', type: 'number' },
                { id: 'fracture', label: 'Prior fragility fracture', type: 'select', options: [
                    { value: 'no', label: 'No' },
                    { value: 'yes', label: 'Yes' }
                ]},
                { id: 'parent_fracture', label: 'Parent hip fracture', type: 'select', options: [
                    { value: 'no', label: 'No' },
                    { value: 'yes', label: 'Yes' }
                ]},
                { id: 'steroids', label: 'Glucocorticoids ≥5mg ≥3mo', type: 'select', options: [
                    { value: 'no', label: 'No' },
                    { value: 'yes', label: 'Yes' }
                ]}
            ],
            calculate: (inputs) => {
                let riskFactors = [];
                
                if (inputs.age >= 65) riskFactors.push('Age ≥65');
                if (inputs.tscore <= -2.5) riskFactors.push('Osteoporosis (T ≤-2.5)');
                else if (inputs.tscore <= -1.0) riskFactors.push('Osteopenia');
                if (inputs.fracture === 'yes') riskFactors.push('Prior fracture');
                if (inputs.parent_fracture === 'yes') riskFactors.push('Parent hip fracture');
                if (inputs.steroids === 'yes') riskFactors.push('Steroid use');
                
                const highRisk = inputs.fracture === 'yes' || inputs.tscore <= -2.5 || 
                    (inputs.steroids === 'yes' && inputs.tscore <= -1.0);
                
                let recommendation;
                if (highRisk) {
                    recommendation = '🔴 High risk - Consider pharmacotherapy. Calculate full FRAX at sheffield.ac.uk/FRAX';
                } else if (riskFactors.length >= 2) {
                    recommendation = '🟡 Moderate risk - Calculate full FRAX for 10-year probability';
                } else {
                    recommendation = '🟢 Lower risk - Reassess in 2-3 years';
                }
                
                return {
                    value: `${riskFactors.length} risk factors`,
                    label: riskFactors.join(', ') || 'No major risk factors',
                    note: recommendation
                };
            }
        },
        {
            id: 'vitamin_d_repletion',
            name: 'Vitamin D Repletion',
            icon: '☀️',
            desc: 'Loading dose calculator',
            fields: [
                { id: 'current', label: 'Current 25(OH)D', type: 'number', unit: 'ng/mL' },
                { id: 'target', label: 'Target Level', type: 'select', options: [
                    { value: '30', label: '30 ng/mL (minimum)' },
                    { value: '40', label: '40 ng/mL (optimal)' },
                    { value: '50', label: '50 ng/mL (osteoporosis)' }
                ]},
                { id: 'weight', label: 'Weight (optional)', type: 'number', unit: 'kg' }
            ],
            calculate: (inputs) => {
                const deficit = parseInt(inputs.target) - inputs.current;
                if (deficit <= 0) {
                    return {
                        value: 'At goal ✓',
                        label: `Current ${inputs.current} ng/mL ≥ target`,
                        note: 'Maintenance: 1000-2000 IU daily or 50,000 IU monthly'
                    };
                }
                
                // ~100 IU raises level by 1 ng/mL in normal weight
                let iuNeeded = deficit * 100;
                if (inputs.weight > 90) iuNeeded *= 1.5; // Obesity adjustment
                
                const weeksNeeded = Math.ceil(iuNeeded / 50000);
                
                return {
                    value: `50,000 IU weekly × ${weeksNeeded} weeks`,
                    label: 'Vitamin D2 or D3 Repletion',
                    note: `Deficit: ${deficit} ng/mL. After loading: 1000-2000 IU daily maintenance. Recheck 25(OH)D in 8-12 weeks.`
                };
            }
        },
        {
            id: 'bisphosphonate_holiday',
            name: 'Bisphosphonate Holiday',
            icon: '💊',
            desc: 'Drug holiday assessment',
            fields: [
                { id: 'drug', label: 'Bisphosphonate', type: 'select', options: [
                    { value: 'alendronate', label: 'Alendronate (Fosamax)' },
                    { value: 'risedronate', label: 'Risedronate (Actonel)' },
                    { value: 'zoledronic', label: 'Zoledronic acid (Reclast)' }
                ]},
                { id: 'years', label: 'Years on Treatment', type: 'number' },
                { id: 'tscore', label: 'Current T-score', type: 'number' },
                { id: 'fracture', label: 'Fracture while on therapy', type: 'select', options: [
                    { value: 'no', label: 'No' },
                    { value: 'yes', label: 'Yes' }
                ]}
            ],
            calculate: (inputs) => {
                const minYears = inputs.drug === 'zoledronic' ? 3 : 5;
                
                if (inputs.years < minYears) {
                    return {
                        value: 'Continue therapy',
                        label: `Minimum ${minYears} years not reached`,
                        note: `Continue until ${minYears} years (oral) or 3 years (IV). Reassess then.`
                    };
                }
                
                // High risk = continue; moderate = holiday okay
                const highRisk = inputs.tscore <= -2.5 || inputs.fracture === 'yes';
                
                if (highRisk) {
                    return {
                        value: 'Continue or switch',
                        label: 'High fracture risk',
                        note: `T-score ≤-2.5 or fracture on therapy = high risk. Consider continuing or switching to anabolic agent (teriparatide, romosozumab).`
                    };
                }
                
                const holidayLength = inputs.drug === 'zoledronic' ? '3-6' : '2-3';
                return {
                    value: `Consider ${holidayLength} year holiday`,
                    label: 'Moderate risk - holiday candidate',
                    note: `Monitor BMD q2 years. Resume if T-score drops significantly or new fracture. Consider CTX for monitoring.`
                };
            }
        },
        {
            id: 'phosphorus_binder',
            name: 'Phosphorus Binder',
            icon: '💊',
            desc: 'CKD phosphorus management',
            fields: [
                { id: 'phosphorus', label: 'Serum Phosphorus', type: 'number', unit: 'mg/dL' },
                { id: 'calcium', label: 'Serum Calcium', type: 'number', unit: 'mg/dL' },
                { id: 'egfr', label: 'eGFR', type: 'number', unit: 'mL/min' }
            ],
            calculate: (inputs) => {
                if (inputs.phosphorus <= 4.5) {
                    return {
                        value: 'No binder needed',
                        label: 'Phosphorus at goal',
                        note: 'Target: 2.5-4.5 mg/dL. Continue dietary restriction if CKD 3-5.'
                    };
                }
                
                let binder;
                if (inputs.calcium > 10.2) {
                    binder = 'Sevelamer or Lanthanum (non-calcium)';
                } else {
                    binder = 'Calcium acetate 667mg with meals (preferred) or Sevelamer';
                }
                
                return {
                    value: binder,
                    label: `Phosphorus ${inputs.phosphorus} - elevated`,
                    note: 'Take binder WITH meals (not between). Dietary phosphorus restriction. Goal: 2.5-4.5 mg/dL.'
                };
            }
        }
    ],
    
    adrenal: [
        {
            id: 'steroid_conversion',
            name: 'Steroid Converter',
            icon: '💊',
            desc: 'Glucocorticoid equivalents',
            fields: [
                { id: 'dose', label: 'Current Dose', type: 'number', unit: 'mg' },
                { id: 'from', label: 'From', type: 'select', options: [
                    { value: 'hydrocortisone', label: 'Hydrocortisone' },
                    { value: 'prednisone', label: 'Prednisone' },
                    { value: 'methylpred', label: 'Methylprednisolone' },
                    { value: 'dexamethasone', label: 'Dexamethasone' },
                    { value: 'cortisone', label: 'Cortisone' }
                ]},
                { id: 'to', label: 'To', type: 'select', options: [
                    { value: 'hydrocortisone', label: 'Hydrocortisone' },
                    { value: 'prednisone', label: 'Prednisone' },
                    { value: 'methylpred', label: 'Methylprednisolone' },
                    { value: 'dexamethasone', label: 'Dexamethasone' },
                    { value: 'cortisone', label: 'Cortisone' }
                ]}
            ],
            calculate: (inputs) => {
                // Equivalencies (mg equivalent to 20mg hydrocortisone)
                const equiv = {
                    hydrocortisone: 20,
                    prednisone: 5,
                    methylpred: 4,
                    dexamethasone: 0.75,
                    cortisone: 25
                };
                
                const hydroEquiv = (inputs.dose / equiv[inputs.from]) * 20;
                const newDose = (hydroEquiv / 20) * equiv[inputs.to];
                
                const names = {
                    hydrocortisone: 'Hydrocortisone',
                    prednisone: 'Prednisone',
                    methylpred: 'Methylprednisolone',
                    dexamethasone: 'Dexamethasone',
                    cortisone: 'Cortisone'
                };
                
                return {
                    value: `${newDose.toFixed(1)} mg`,
                    label: `${names[inputs.to]} equivalent`,
                    note: `Equipotent doses: HC 20 = Pred 5 = Methylpred 4 = Dex 0.75 = Cortisone 25 mg`
                };
            }
        },
        {
            id: 'hydro_dosing',
            name: 'Hydrocortisone Replacement',
            icon: '⏰',
            desc: 'Adrenal insufficiency dosing',
            fields: [
                { id: 'weight', label: 'Weight', type: 'number', unit: 'kg' },
                { id: 'type', label: 'Type', type: 'select', options: [
                    { value: 'primary', label: 'Primary AI (Addison)' },
                    { value: 'secondary', label: 'Secondary AI (pituitary)' },
                    { value: 'cah', label: 'CAH maintenance' }
                ]},
                { id: 'stress', label: 'Stress Dosing', type: 'select', options: [
                    { value: 'none', label: 'Maintenance (no stress)' },
                    { value: 'minor', label: 'Minor illness/stress (2-3x)' },
                    { value: 'moderate', label: 'Moderate stress (50mg q8h)' },
                    { value: 'major', label: 'Major surgery/ICU (100mg q8h)' }
                ]}
            ],
            calculate: (inputs) => {
                if (inputs.stress !== 'none') {
                    const stressDoses = {
                        minor: { dose: '30-45 mg/day', note: 'Double or triple usual dose. Split TID. Resume normal when recovered.' },
                        moderate: { dose: '50 mg q8h', note: 'For procedures, moderate illness. Taper over 1-3 days.' },
                        major: { dose: '100 mg IV q8h', note: 'For major surgery, sepsis, ICU. Then rapid taper over 3-5 days.' }
                    };
                    const s = stressDoses[inputs.stress];
                    return { value: s.dose, label: 'Stress Dose', note: s.note };
                }
                
                // Maintenance: 15-25 mg/day, weight-based
                let dose = Math.round(inputs.weight * 0.25);
                dose = Math.min(Math.max(dose, 15), 25);
                
                const morning = Math.round(dose * 0.5);
                const afternoon = Math.round(dose * 0.3);
                const evening = dose - morning - afternoon;
                
                let note = `Split: ${morning}mg AM wake, ${afternoon}mg early afternoon, ${evening}mg late afternoon`;
                
                if (inputs.type === 'primary') {
                    note += '. Add fludrocortisone 0.05-0.2 mg daily.';
                }
                
                return {
                    value: `${dose} mg/day`,
                    label: 'Maintenance Hydrocortisone',
                    note: note
                };
            }
        },
        {
            id: 'cosyntropin_interp',
            name: 'Cosyntropin Test',
            icon: '🧪',
            desc: 'Stim test interpretation',
            fields: [
                { id: 'baseline', label: 'Baseline Cortisol', type: 'number', unit: 'mcg/dL' },
                { id: 'stim30', label: '30-min Cortisol', type: 'number', unit: 'mcg/dL' },
                { id: 'stim60', label: '60-min Cortisol (optional)', type: 'number', unit: 'mcg/dL' }
            ],
            calculate: (inputs) => {
                const peak = Math.max(inputs.stim30, inputs.stim60 || 0);
                const delta = peak - inputs.baseline;
                
                let result, note;
                if (peak >= 18) {
                    result = '✓ Normal Response';
                    note = 'Peak cortisol ≥18 mcg/dL = adequate adrenal function. Primary AI excluded.';
                } else if (peak >= 14) {
                    result = '⚠️ Borderline';
                    note = 'Peak 14-18 mcg/dL is indeterminate. Consider clinical context, repeat testing, or empiric treatment if symptomatic.';
                } else {
                    result = '🔴 Adrenal Insufficiency';
                    note = `Peak <14 mcg/dL suggests AI. Check ACTH to differentiate primary (high) vs secondary (low/normal).`;
                }
                
                return {
                    value: result,
                    label: `Peak: ${peak} mcg/dL | Δ: ${delta.toFixed(1)}`,
                    note: note
                };
            }
        },
        {
            id: 'pheochromocytoma',
            name: 'Pheo Screening',
            icon: '📈',
            desc: 'Metanephrine interpretation',
            fields: [
                { id: 'metanephrine', label: 'Plasma Metanephrine', type: 'number', unit: 'nmol/L' },
                { id: 'normetanephrine', label: 'Plasma Normetanephrine', type: 'number', unit: 'nmol/L' }
            ],
            calculate: (inputs) => {
                // Upper limits vary by assay; using common cutoffs
                const metHigh = inputs.metanephrine > 0.5;
                const normetHigh = inputs.normetanephrine > 0.9;
                
                let result, note;
                if (inputs.metanephrine > 2.0 || inputs.normetanephrine > 3.0) {
                    result = '🔴 Highly Suspicious';
                    note = 'Values >3-4× ULN have high PPV for pheo. Proceed to imaging (CT/MRI adrenals).';
                } else if (metHigh || normetHigh) {
                    result = '🟡 Mildly Elevated';
                    note = 'Mild elevations common with stress, meds (TCAs, decongestants). Consider repeat fasting, seated. If persistent, image.';
                } else {
                    result = '🟢 Normal';
                    note = 'Normal metanephrines essentially exclude pheo (sensitivity >95%).';
                }
                
                return {
                    value: result,
                    label: 'Pheochromocytoma Screen',
                    note: note
                };
            }
        }
    ],
    
    pituitary: [
        {
            id: 'igt_response',
            name: 'GH Stimulation (ITT)',
            icon: '📉',
            desc: 'Insulin tolerance test',
            fields: [
                { id: 'nadir_glucose', label: 'Nadir Glucose', type: 'number', unit: 'mg/dL' },
                { id: 'peak_gh', label: 'Peak GH', type: 'number', unit: 'ng/mL' },
                { id: 'peak_cortisol', label: 'Peak Cortisol', type: 'number', unit: 'mcg/dL' }
            ],
            calculate: (inputs) => {
                if (inputs.nadir_glucose > 40) {
                    return {
                        value: '⚠️ Invalid Test',
                        label: 'Inadequate hypoglycemia',
                        note: 'Glucose must drop <40 mg/dL for valid ITT. Consider repeating or alternative test (glucagon, GHRH-arginine).'
                    };
                }
                
                const results = [];
                
                // GH interpretation
                if (inputs.peak_gh >= 5) results.push('GH: Normal (≥5)');
                else if (inputs.peak_gh >= 3) results.push('GH: Partial deficiency (3-5)');
                else results.push('GH: Deficient (<3)');
                
                // Cortisol interpretation
                if (inputs.peak_cortisol >= 18) results.push('ACTH axis: Intact');
                else results.push('ACTH axis: Insufficient');
                
                return {
                    value: inputs.peak_gh >= 5 ? '✓ Normal' : '🔴 Deficient',
                    label: 'GH Stimulation Response',
                    note: results.join('. ')
                };
            }
        },
        {
            id: 'prolactin_interp',
            name: 'Prolactin Interpretation',
            icon: '🧪',
            desc: 'Hyperprolactinemia workup',
            fields: [
                { id: 'prolactin', label: 'Prolactin', type: 'number', unit: 'ng/mL' },
                { id: 'tumor', label: 'Pituitary Mass', type: 'select', options: [
                    { value: 'none', label: 'No mass seen' },
                    { value: 'micro', label: 'Microadenoma (<10mm)' },
                    { value: 'macro', label: 'Macroadenoma (≥10mm)' }
                ]}
            ],
            calculate: (inputs) => {
                let interpretation, action;
                
                if (inputs.prolactin > 200) {
                    interpretation = '🔴 Prolactinoma likely';
                    action = 'PRL >200 highly suggestive of prolactinoma. Start dopamine agonist (cabergoline preferred). MRI pituitary.';
                } else if (inputs.prolactin > 100) {
                    interpretation = '🟡 Moderate elevation';
                    action = inputs.tumor === 'macro' ? 
                        'Macroadenoma with PRL 100-200 could be stalk effect or prolactinoma. Consider surgery consultation.' :
                        'Likely prolactinoma if micro. R/O medications, hypothyroidism. Consider dopamine agonist.';
                } else if (inputs.prolactin > 25) {
                    interpretation = '🟡 Mild elevation';
                    action = 'R/O: Medications (antipsychotics, metoclopramide), hypothyroidism, pregnancy, stalk effect if mass present.';
                } else {
                    interpretation = '🟢 Normal';
                    action = 'Normal prolactin. If mass present, not a prolactinoma.';
                }
                
                return {
                    value: interpretation,
                    label: `Prolactin: ${inputs.prolactin} ng/mL`,
                    note: action
                };
            }
        },
        {
            id: 'acromegaly_screening',
            name: 'Acromegaly Screening',
            icon: '📏',
            desc: 'IGF-1 and GH interpretation',
            fields: [
                { id: 'igf1', label: 'IGF-1', type: 'number', unit: 'ng/mL' },
                { id: 'age', label: 'Age', type: 'number', unit: 'years' },
                { id: 'sex', label: 'Sex', type: 'select', options: [
                    { value: 'male', label: 'Male' },
                    { value: 'female', label: 'Female' }
                ]}
            ],
            calculate: (inputs) => {
                // Simplified age-adjusted ULN (actual varies by assay)
                let uln;
                if (inputs.age < 20) uln = 450;
                else if (inputs.age < 30) uln = 350;
                else if (inputs.age < 40) uln = 280;
                else if (inputs.age < 50) uln = 250;
                else if (inputs.age < 60) uln = 220;
                else uln = 200;
                
                const ratio = inputs.igf1 / uln;
                let result, note;
                
                if (ratio > 1.3) {
                    result = '🔴 Elevated - suspect acromegaly';
                    note = 'IGF-1 significantly elevated. Confirm with oral glucose tolerance test (GH nadir >1 ng/mL = acromegaly). MRI pituitary.';
                } else if (ratio > 1.0) {
                    result = '🟡 Borderline high';
                    note = 'IGF-1 at upper limit. If clinical suspicion, do OGTT for GH suppression.';
                } else {
                    result = '🟢 Normal';
                    note = 'Normal IGF-1 makes acromegaly unlikely. Consider clinical context.';
                }
                
                return {
                    value: result,
                    label: `IGF-1: ${inputs.igf1} ng/mL (age-ULN ~${uln})`,
                    note: note
                };
            }
        }
    ],
    
    lipids: [
        {
            id: 'ldl_calculated',
            name: 'LDL Calculation',
            icon: '🫀',
            desc: 'Friedewald formula',
            fields: [
                { id: 'tc', label: 'Total Cholesterol', type: 'number', unit: 'mg/dL' },
                { id: 'hdl', label: 'HDL', type: 'number', unit: 'mg/dL' },
                { id: 'tg', label: 'Triglycerides', type: 'number', unit: 'mg/dL' }
            ],
            calculate: (inputs) => {
                if (inputs.tg > 400) {
                    return {
                        value: 'Cannot calculate',
                        label: 'TG >400 mg/dL',
                        note: 'Friedewald inaccurate with TG >400. Use direct LDL measurement.'
                    };
                }
                
                const ldl = inputs.tc - inputs.hdl - (inputs.tg / 5);
                const nonHdl = inputs.tc - inputs.hdl;
                
                let risk;
                if (ldl < 70) risk = '🟢 Optimal for high-risk';
                else if (ldl < 100) risk = '🟢 Optimal/near optimal';
                else if (ldl < 130) risk = '🟡 Borderline high';
                else if (ldl < 160) risk = '🟠 High';
                else risk = '🔴 Very high';
                
                return {
                    value: `${Math.round(ldl)} mg/dL`,
                    label: 'Calculated LDL',
                    note: `${risk}. Non-HDL: ${Math.round(nonHdl)} mg/dL (goal: LDL goal + 30)`
                };
            }
        },
        {
            id: 'ascvd_risk',
            name: 'ASCVD Risk (Simplified)',
            icon: '❤️',
            desc: '10-year CV risk factors',
            fields: [
                { id: 'age', label: 'Age', type: 'number', unit: 'years' },
                { id: 'sex', label: 'Sex', type: 'select', options: [
                    { value: 'male', label: 'Male' },
                    { value: 'female', label: 'Female' }
                ]},
                { id: 'ldl', label: 'LDL', type: 'number', unit: 'mg/dL' },
                { id: 'hdl', label: 'HDL', type: 'number', unit: 'mg/dL' },
                { id: 'sbp', label: 'Systolic BP', type: 'number', unit: 'mmHg' },
                { id: 'dm', label: 'Diabetes', type: 'select', options: [
                    { value: 'no', label: 'No' },
                    { value: 'yes', label: 'Yes' }
                ]},
                { id: 'smoker', label: 'Current Smoker', type: 'select', options: [
                    { value: 'no', label: 'No' },
                    { value: 'yes', label: 'Yes' }
                ]}
            ],
            calculate: (inputs) => {
                // Simplified risk categorization (use ACC/AHA calculator for precise %)
                let riskFactors = 0;
                if (inputs.age >= 55) riskFactors++;
                if (inputs.sex === 'male') riskFactors++;
                if (inputs.ldl >= 160) riskFactors++;
                else if (inputs.ldl >= 130) riskFactors += 0.5;
                if (inputs.hdl < 40) riskFactors++;
                if (inputs.sbp >= 140) riskFactors++;
                else if (inputs.sbp >= 130) riskFactors += 0.5;
                if (inputs.dm === 'yes') riskFactors += 1.5;
                if (inputs.smoker === 'yes') riskFactors++;
                
                let category, recommendation;
                if (riskFactors >= 4 || inputs.dm === 'yes') {
                    category = '🔴 High Risk (≥20%)';
                    recommendation = 'High-intensity statin (atorvastatin 40-80mg or rosuvastatin 20-40mg). LDL goal <70.';
                } else if (riskFactors >= 2) {
                    category = '🟡 Intermediate Risk (7.5-20%)';
                    recommendation = 'Moderate-high intensity statin. Consider risk enhancers, CAC score. LDL goal <100.';
                } else {
                    category = '🟢 Low Risk (<7.5%)';
                    recommendation = 'Lifestyle modification. Consider statin if LDL ≥160.';
                }
                
                return {
                    value: category,
                    label: 'Estimated 10-Year ASCVD Risk',
                    note: `${recommendation} Calculate precise risk at tools.acc.org/ASCVD-Risk-Estimator`
                };
            }
        },
        {
            id: 'statin_intensity',
            name: 'Statin Intensity',
            icon: '💊',
            desc: 'LDL reduction by dose',
            fields: [
                { id: 'statin', label: 'Statin', type: 'select', options: [
                    { value: 'atorvastatin_10', label: 'Atorvastatin 10mg' },
                    { value: 'atorvastatin_20', label: 'Atorvastatin 20mg' },
                    { value: 'atorvastatin_40', label: 'Atorvastatin 40mg' },
                    { value: 'atorvastatin_80', label: 'Atorvastatin 80mg' },
                    { value: 'rosuvastatin_5', label: 'Rosuvastatin 5mg' },
                    { value: 'rosuvastatin_10', label: 'Rosuvastatin 10mg' },
                    { value: 'rosuvastatin_20', label: 'Rosuvastatin 20mg' },
                    { value: 'rosuvastatin_40', label: 'Rosuvastatin 40mg' },
                    { value: 'simvastatin_20', label: 'Simvastatin 20mg' },
                    { value: 'simvastatin_40', label: 'Simvastatin 40mg' },
                    { value: 'pravastatin_40', label: 'Pravastatin 40mg' }
                ]},
                { id: 'baseline_ldl', label: 'Baseline LDL', type: 'number', unit: 'mg/dL' }
            ],
            calculate: (inputs) => {
                const reductions = {
                    atorvastatin_10: { pct: 30, intensity: 'Moderate' },
                    atorvastatin_20: { pct: 37, intensity: 'Moderate' },
                    atorvastatin_40: { pct: 43, intensity: 'High' },
                    atorvastatin_80: { pct: 50, intensity: 'High' },
                    rosuvastatin_5: { pct: 40, intensity: 'Moderate' },
                    rosuvastatin_10: { pct: 45, intensity: 'High' },
                    rosuvastatin_20: { pct: 50, intensity: 'High' },
                    rosuvastatin_40: { pct: 55, intensity: 'High' },
                    simvastatin_20: { pct: 30, intensity: 'Moderate' },
                    simvastatin_40: { pct: 37, intensity: 'Moderate' },
                    pravastatin_40: { pct: 30, intensity: 'Moderate' }
                };
                
                const { pct, intensity } = reductions[inputs.statin];
                const expectedLdl = inputs.baseline_ldl * (1 - pct/100);
                
                return {
                    value: `~${pct}% reduction`,
                    label: `${intensity} Intensity`,
                    note: `Expected LDL: ~${Math.round(expectedLdl)} mg/dL (from ${inputs.baseline_ldl}). High intensity = ≥50% reduction.`
                };
            }
        }
    ],
    
    reproductive: [
        {
            id: 'testosterone_interp',
            name: 'Testosterone Interpretation',
            icon: '🧬',
            desc: 'Male hypogonadism evaluation',
            fields: [
                { id: 'total_t', label: 'Total Testosterone', type: 'number', unit: 'ng/dL' },
                { id: 'time', label: 'Time Drawn', type: 'select', options: [
                    { value: 'am', label: 'AM (before 10am)' },
                    { value: 'pm', label: 'PM (after 10am)' }
                ]},
                { id: 'symptoms', label: 'Symptoms Present', type: 'select', options: [
                    { value: 'yes', label: 'Yes (fatigue, low libido, ED)' },
                    { value: 'no', label: 'No / Screening only' }
                ]}
            ],
            calculate: (inputs) => {
                if (inputs.time === 'pm') {
                    return {
                        value: '⚠️ Repeat AM',
                        label: 'Suboptimal timing',
                        note: 'Testosterone peaks in AM. Repeat fasting, before 10 AM for accurate result.'
                    };
                }
                
                let interpretation, action;
                if (inputs.total_t < 264) {
                    interpretation = '🔴 Low Testosterone';
                    action = 'Confirm with repeat AM testosterone + LH/FSH. If confirmed low + symptoms, evaluate for primary vs secondary hypogonadism.';
                } else if (inputs.total_t < 300) {
                    interpretation = '🟡 Borderline Low';
                    action = 'Gray zone (264-300). Consider free testosterone, SHBG. Treat if symptomatic + confirmed low.';
                } else if (inputs.total_t <= 1000) {
                    interpretation = '🟢 Normal';
                    action = inputs.symptoms === 'yes' ? 
                        'Normal testosterone. Evaluate other causes of symptoms (thyroid, depression, sleep apnea).' :
                        'Normal testosterone level.';
                } else {
                    interpretation = '⬆️ Elevated';
                    action = 'Consider exogenous testosterone, tumor. Check DHEA-S, androstenedione if no exogenous use.';
                }
                
                return {
                    value: interpretation,
                    label: `Total T: ${inputs.total_t} ng/dL`,
                    note: action
                };
            }
        },
        {
            id: 'menopause_hrt',
            name: 'Menopause / HRT Assessment',
            icon: '♀️',
            desc: 'HRT candidacy evaluation',
            fields: [
                { id: 'age', label: 'Age', type: 'number', unit: 'years' },
                { id: 'years_since_lmp', label: 'Years Since LMP', type: 'number' },
                { id: 'symptoms', label: 'Vasomotor Symptoms', type: 'select', options: [
                    { value: 'none', label: 'None/Mild' },
                    { value: 'moderate', label: 'Moderate (affecting daily life)' },
                    { value: 'severe', label: 'Severe (affecting sleep, work)' }
                ]},
                { id: 'uterus', label: 'Uterus Status', type: 'select', options: [
                    { value: 'intact', label: 'Intact' },
                    { value: 'absent', label: 'Hysterectomy' }
                ]},
                { id: 'contraindications', label: 'Contraindications', type: 'select', options: [
                    { value: 'none', label: 'None' },
                    { value: 'relative', label: 'Relative (migraine, gallbladder)' },
                    { value: 'absolute', label: 'Absolute (breast CA, DVT, stroke, CAD)' }
                ]}
            ],
            calculate: (inputs) => {
                if (inputs.contraindications === 'absolute') {
                    return {
                        value: '🚫 HRT Contraindicated',
                        label: 'Absolute contraindication present',
                        note: 'Consider non-hormonal options: SSRIs/SNRIs (paroxetine, venlafaxine), gabapentin, clonidine, cognitive behavioral therapy.'
                    };
                }
                
                const withinWindow = inputs.years_since_lmp <= 10 && inputs.age < 60;
                
                if (inputs.symptoms === 'none') {
                    return {
                        value: 'HRT Not Indicated',
                        label: 'No significant vasomotor symptoms',
                        note: 'HRT primarily for bothersome vasomotor symptoms. Monitor bone health, consider other indications.'
                    };
                }
                
                let recommendation, regimen;
                if (withinWindow) {
                    recommendation = '✓ HRT Candidate';
                    regimen = inputs.uterus === 'intact' ?
                        'Estrogen + Progestogen (to protect endometrium). Options: CEE/MPA, transdermal E2 + oral/IUD progestin.' :
                        'Estrogen-only therapy (no progestogen needed). Transdermal preferred (lower VTE risk).';
                } else {
                    recommendation = '⚠️ Outside Optimal Window';
                    regimen = 'Age >60 or >10 years post-menopause: Higher risk with new HRT start. Consider lowest dose, transdermal route, or non-hormonal options.';
                }
                
                return {
                    value: recommendation,
                    label: `${inputs.symptoms} symptoms, ${inputs.years_since_lmp} yrs postmenopause`,
                    note: regimen
                };
            }
        },
        {
            id: 'pcos_diagnosis',
            name: 'PCOS Screening',
            icon: '🔬',
            desc: 'Rotterdam criteria',
            fields: [
                { id: 'oligo', label: 'Oligomenorrhea/Amenorrhea', type: 'select', options: [
                    { value: 'no', label: 'No (regular cycles)' },
                    { value: 'yes', label: 'Yes (<8 cycles/year or >35 day cycles)' }
                ]},
                { id: 'hyperandrogenism', label: 'Hyperandrogenism', type: 'select', options: [
                    { value: 'no', label: 'No' },
                    { value: 'clinical', label: 'Clinical (hirsutism, acne, alopecia)' },
                    { value: 'biochemical', label: 'Biochemical (elevated androgens)' },
                    { value: 'both', label: 'Both clinical + biochemical' }
                ]},
                { id: 'pco_morphology', label: 'Polycystic Ovaries on US', type: 'select', options: [
                    { value: 'no', label: 'No' },
                    { value: 'yes', label: 'Yes (≥12 follicles or volume >10mL)' }
                ]}
            ],
            calculate: (inputs) => {
                let criteria = 0;
                let present = [];
                
                if (inputs.oligo === 'yes') { criteria++; present.push('Oligo/anovulation'); }
                if (inputs.hyperandrogenism !== 'no') { criteria++; present.push('Hyperandrogenism'); }
                if (inputs.pco_morphology === 'yes') { criteria++; present.push('PCO morphology'); }
                
                let result, note;
                if (criteria >= 2) {
                    result = '✓ PCOS (Rotterdam Criteria Met)';
                    note = `${criteria}/3 criteria: ${present.join(' + ')}. AFTER excluding other causes (CAH, Cushing's, androgen-secreting tumor, thyroid disease, hyperprolactinemia).`;
                } else if (criteria === 1) {
                    result = '⚠️ Incomplete - 1 criterion';
                    note = `Only ${present[0] || 'one criterion'} present. Need 2 of 3 Rotterdam criteria. Consider additional workup.`;
                } else {
                    result = 'PCOS Unlikely';
                    note = 'No Rotterdam criteria met. Consider other diagnoses.';
                }
                
                return {
                    value: result,
                    label: `${criteria} of 3 Rotterdam criteria`,
                    note: note
                };
            }
        }
    ],
    
    general: [
        {
            id: 'bmi',
            name: 'BMI Calculator',
            icon: '⚖️',
            desc: 'Body Mass Index',
            fields: [
                { id: 'weight', label: 'Weight', type: 'number', unit: 'kg' },
                { id: 'height', label: 'Height', type: 'number', unit: 'cm' }
            ],
            calculate: (inputs) => {
                const heightM = inputs.height / 100;
                const bmi = inputs.weight / (heightM * heightM);
                
                let category, color;
                if (bmi < 18.5) { category = 'Underweight'; color = '🟡'; }
                else if (bmi < 25) { category = 'Normal'; color = '🟢'; }
                else if (bmi < 30) { category = 'Overweight'; color = '🟡'; }
                else if (bmi < 35) { category = 'Obesity Class I'; color = '🟠'; }
                else if (bmi < 40) { category = 'Obesity Class II'; color = '🔴'; }
                else { category = 'Obesity Class III'; color = '🔴'; }
                
                return {
                    value: bmi.toFixed(1),
                    label: 'BMI (kg/m²)',
                    note: `${color} ${category}`
                };
            }
        },
        {
            id: 'bsa',
            name: 'Body Surface Area',
            icon: '📐',
            desc: 'Mosteller formula',
            fields: [
                { id: 'weight', label: 'Weight', type: 'number', unit: 'kg' },
                { id: 'height', label: 'Height', type: 'number', unit: 'cm' }
            ],
            calculate: (inputs) => {
                const bsa = Math.sqrt((inputs.height * inputs.weight) / 3600);
                return {
                    value: `${bsa.toFixed(2)} m²`,
                    label: 'Body Surface Area',
                    note: 'Mosteller formula: √(height × weight / 3600)'
                };
            }
        },
        {
            id: 'ideal_body_weight',
            name: 'Ideal Body Weight',
            icon: '🎯',
            desc: 'Devine formula',
            fields: [
                { id: 'height', label: 'Height', type: 'number', unit: 'cm' },
                { id: 'sex', label: 'Sex', type: 'select', options: [
                    { value: 'male', label: 'Male' },
                    { value: 'female', label: 'Female' }
                ]}
            ],
            calculate: (inputs) => {
                const heightIn = inputs.height / 2.54;
                const inchesOver5ft = heightIn - 60;
                
                let ibw;
                if (inputs.sex === 'male') {
                    ibw = 50 + (2.3 * inchesOver5ft);
                } else {
                    ibw = 45.5 + (2.3 * inchesOver5ft);
                }
                
                return {
                    value: `${ibw.toFixed(1)} kg`,
                    label: 'Ideal Body Weight',
                    note: 'Devine formula. Used for medication dosing, ventilator settings.'
                };
            }
        },
        {
            id: 'adjusted_body_weight',
            name: 'Adjusted Body Weight',
            icon: '⚖️',
            desc: 'For obesity dosing',
            fields: [
                { id: 'actual', label: 'Actual Weight', type: 'number', unit: 'kg' },
                { id: 'height', label: 'Height', type: 'number', unit: 'cm' },
                { id: 'sex', label: 'Sex', type: 'select', options: [
                    { value: 'male', label: 'Male' },
                    { value: 'female', label: 'Female' }
                ]}
            ],
            calculate: (inputs) => {
                const heightIn = inputs.height / 2.54;
                const inchesOver5ft = heightIn - 60;
                const ibw = inputs.sex === 'male' ? 50 + (2.3 * inchesOver5ft) : 45.5 + (2.3 * inchesOver5ft);
                
                // ABW = IBW + 0.4(actual - IBW)
                const abw = ibw + 0.4 * (inputs.actual - ibw);
                
                return {
                    value: `${abw.toFixed(1)} kg`,
                    label: 'Adjusted Body Weight',
                    note: `IBW: ${ibw.toFixed(1)} kg. ABW = IBW + 0.4 × (Actual - IBW). Use for drug dosing in obesity.`
                };
            }
        },
        {
            id: 'anion_gap',
            name: 'Anion Gap',
            icon: '⚗️',
            desc: 'Metabolic acidosis workup',
            fields: [
                { id: 'sodium', label: 'Sodium', type: 'number', unit: 'mEq/L' },
                { id: 'chloride', label: 'Chloride', type: 'number', unit: 'mEq/L' },
                { id: 'bicarb', label: 'Bicarbonate', type: 'number', unit: 'mEq/L' },
                { id: 'albumin', label: 'Albumin (optional)', type: 'number', unit: 'g/dL' }
            ],
            calculate: (inputs) => {
                const ag = inputs.sodium - inputs.chloride - inputs.bicarb;
                let correctedAg = ag;
                
                if (inputs.albumin && inputs.albumin < 4) {
                    correctedAg = ag + 2.5 * (4 - inputs.albumin);
                }
                
                let interpretation;
                if (correctedAg > 12) {
                    interpretation = '⬆️ Elevated AG - MUDPILES: Methanol, Uremia, DKA, Propylene glycol, Isoniazid/Iron, Lactic acidosis, Ethylene glycol, Salicylates';
                } else if (correctedAg < 6) {
                    interpretation = '⬇️ Low AG - Consider hypoalbuminemia, multiple myeloma, lithium';
                } else {
                    interpretation = '✓ Normal AG (8-12)';
                }
                
                return {
                    value: `${ag} mEq/L`,
                    label: inputs.albumin ? `Corrected AG: ${correctedAg.toFixed(0)}` : 'Anion Gap',
                    note: interpretation
                };
            }
        },
        {
            id: 'sodium_correction',
            name: 'Sodium Correction',
            icon: '🧂',
            desc: 'For hyperglycemia',
            fields: [
                { id: 'sodium', label: 'Measured Sodium', type: 'number', unit: 'mEq/L' },
                { id: 'glucose', label: 'Glucose', type: 'number', unit: 'mg/dL' }
            ],
            calculate: (inputs) => {
                // Corrected Na = Measured Na + 1.6 × ((Glucose - 100) / 100)
                const correctedNa = inputs.sodium + (1.6 * (inputs.glucose - 100) / 100);
                
                let interpretation;
                if (correctedNa < 135) {
                    interpretation = '⬇️ True hyponatremia (even after correction)';
                } else if (correctedNa > 145) {
                    interpretation = '⬆️ True hypernatremia (masked by hyperglycemia)';
                } else {
                    interpretation = '✓ Corrected sodium is normal';
                }
                
                return {
                    value: `${correctedNa.toFixed(0)} mEq/L`,
                    label: 'Corrected Sodium',
                    note: `${interpretation}. Add 1.6 mEq/L per 100 mg/dL glucose above 100. As glucose normalizes, Na will rise.`
                };
            }
        },
        {
            id: 'free_water_deficit',
            name: 'Free Water Deficit',
            icon: '💧',
            desc: 'For hypernatremia',
            fields: [
                { id: 'weight', label: 'Weight', type: 'number', unit: 'kg' },
                { id: 'sodium', label: 'Current Sodium', type: 'number', unit: 'mEq/L' },
                { id: 'sex', label: 'Sex', type: 'select', options: [
                    { value: 'male', label: 'Male (TBW 60%)' },
                    { value: 'female', label: 'Female (TBW 50%)' },
                    { value: 'elderly_m', label: 'Elderly Male (TBW 50%)' },
                    { value: 'elderly_f', label: 'Elderly Female (TBW 45%)' }
                ]}
            ],
            calculate: (inputs) => {
                const tbwFactors = { male: 0.6, female: 0.5, elderly_m: 0.5, elderly_f: 0.45 };
                const tbw = inputs.weight * tbwFactors[inputs.sex];
                
                // Deficit = TBW × ((Na / 140) - 1)
                const deficit = tbw * ((inputs.sodium / 140) - 1);
                
                // Rate: correct by max 10-12 mEq/L per 24h
                const correctionRate = deficit > 0 ? (deficit / 2).toFixed(1) : 0;
                
                return {
                    value: `${deficit.toFixed(1)} L`,
                    label: 'Free Water Deficit',
                    note: `TBW: ${tbw.toFixed(1)} L. Replace slowly: ~${correctionRate} L over first 24h. Max correction: 10-12 mEq/L per day to avoid cerebral edema.`
                };
            }
        },
        {
            id: 'osmolality',
            name: 'Serum Osmolality',
            icon: '⚗️',
            desc: 'Calculated vs measured',
            fields: [
                { id: 'sodium', label: 'Sodium', type: 'number', unit: 'mEq/L' },
                { id: 'glucose', label: 'Glucose', type: 'number', unit: 'mg/dL' },
                { id: 'bun', label: 'BUN', type: 'number', unit: 'mg/dL' },
                { id: 'measured', label: 'Measured Osm (optional)', type: 'number', unit: 'mOsm/kg' }
            ],
            calculate: (inputs) => {
                const calcOsm = (2 * inputs.sodium) + (inputs.glucose / 18) + (inputs.bun / 2.8);
                
                let note = `Formula: 2×Na + Glucose/18 + BUN/2.8. Normal: 275-295 mOsm/kg.`;
                
                if (inputs.measured) {
                    const gap = inputs.measured - calcOsm;
                    if (gap > 10) {
                        note = `⚠️ Osmolar gap: ${gap.toFixed(0)} (elevated >10). Consider toxic alcohols (methanol, ethylene glycol), ethanol.`;
                    } else {
                        note = `Osmolar gap: ${gap.toFixed(0)} (normal <10).`;
                    }
                }
                
                return {
                    value: `${calcOsm.toFixed(0)} mOsm/kg`,
                    label: 'Calculated Osmolality',
                    note: note
                };
            }
        }
    ]
};
