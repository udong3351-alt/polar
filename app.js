// 3D Vector Utility Class
class Vector3D {
    constructor(x = 0, y = 0, z = 0) {
        this.x = x;
        this.y = y;
        this.z = z;
    }

    add(v) { return new Vector3D(this.x + v.x, this.y + v.y, this.z + v.z); }
    sub(v) { return new Vector3D(this.x - v.x, this.y - v.y, this.z - v.z); }
    mult(n) { return new Vector3D(this.x * n, this.y * n, this.z * n); }
    div(n) { return new Vector3D(this.x / n, this.y / n, this.z / n); }
    mag() { return Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z); }
    normalize() {
        const m = this.mag();
        return m > 0 ? this.div(m) : new Vector3D();
    }
    clone() { return new Vector3D(this.x, this.y, this.z); }

    rotateX(angle) {
        const rad = (angle * Math.PI) / 180;
        const cos = Math.cos(rad);
        const sin = Math.sin(rad);
        return new Vector3D(this.x, this.y * cos - this.z * sin, this.y * sin + this.z * cos);
    }

    rotateY(angle) {
        const rad = (angle * Math.PI) / 180;
        const cos = Math.cos(rad);
        const sin = Math.sin(rad);
        return new Vector3D(this.x * cos + this.z * sin, this.y, -this.x * sin + this.z * cos);
    }
}

// State Definition
const state = {
    currentPreset: 'linear',
    electronegativities: {
        central: 3.0,
        surrounding: [2.5, 2.5, 2.5, 2.5]
    },
    rotation: { x: 15, y: -30 },
    drag: { isDragging: false, startX: 0, startY: 0 },
    electricField: false,
    microwave: false,
    temperature: 20.0,
    particles: [],
    moleculeRotationVelocity: new Vector3D(),
    atoms: []
};

// Colors matching pink visual palette
const ATOM_COLORS = {
    central: '#3d2b32', // Deep Charcoal Rose
    surrounding: [
        '#ff758f', // Vibrant Rose Pink
        '#b388ff', // Pastel Lavender
        '#ffb7b2', // Peach/Coral
        '#ff85a2'  // Soft Pink
    ]
};

const BOND_LENGTH = 100;

// Update molecule structures in 3D local coordinate space
function updateMoleculeStructure() {
    const preset = state.currentPreset;
    const enCentral = state.electronegativities.central;
    const enSurr = state.electronegativities.surrounding;
    
    state.atoms = [];
    
    // Central Atom (A) at origin
    state.atoms.push({
        id: 'central',
        name: 'A',
        localPos: new Vector3D(0, 0, 0),
        en: enCentral,
        color: ATOM_COLORS.central,
        radius: 24
    });

    if (preset === 'linear') {
        state.atoms.push({
            id: 's0', name: 'B₁',
            localPos: new Vector3D(-BOND_LENGTH, 0, 0),
            en: enSurr[0], color: ATOM_COLORS.surrounding[0], radius: 18
        });
        state.atoms.push({
            id: 's1', name: 'B₂',
            localPos: new Vector3D(BOND_LENGTH, 0, 0),
            en: enSurr[1], color: ATOM_COLORS.surrounding[1], radius: 18
        });
    } else if (preset === 'bent') {
        const angleRad = (104.5 * Math.PI) / 180;
        const halfAngle = angleRad / 2;
        state.atoms[0].localPos = new Vector3D(0, -BOND_LENGTH * Math.cos(halfAngle) * 0.5, 0);

        state.atoms.push({
            id: 's0', name: 'B₁',
            localPos: new Vector3D(-BOND_LENGTH * Math.sin(halfAngle), BOND_LENGTH * Math.cos(halfAngle) * 0.5, 0),
            en: enSurr[0], color: ATOM_COLORS.surrounding[0], radius: 18
        });
        state.atoms.push({
            id: 's1', name: 'B₂',
            localPos: new Vector3D(BOND_LENGTH * Math.sin(halfAngle), BOND_LENGTH * Math.cos(halfAngle) * 0.5, 0),
            en: enSurr[1], color: ATOM_COLORS.surrounding[1], radius: 18
        });
    } else if (preset === 'planar') {
        state.atoms.push({
            id: 's0', name: 'B₁',
            localPos: new Vector3D(0, -BOND_LENGTH, 0),
            en: enSurr[0], color: ATOM_COLORS.surrounding[0], radius: 18
        });
        state.atoms.push({
            id: 's1', name: 'B₂',
            localPos: new Vector3D(BOND_LENGTH * Math.cos(30 * Math.PI / 180), BOND_LENGTH * Math.sin(30 * Math.PI / 180), 0),
            en: enSurr[1], color: ATOM_COLORS.surrounding[1], radius: 18
        });
        state.atoms.push({
            id: 's2', name: 'B₃',
            localPos: new Vector3D(-BOND_LENGTH * Math.cos(30 * Math.PI / 180), BOND_LENGTH * Math.sin(30 * Math.PI / 180), 0),
            en: enSurr[2], color: ATOM_COLORS.surrounding[2], radius: 18
        });
    } else if (preset === 'tetrahedral') {
        state.atoms.push({
            id: 's0', name: 'B₁',
            localPos: new Vector3D(0, BOND_LENGTH, 0),
            en: enSurr[0], color: ATOM_COLORS.surrounding[0], radius: 18
        });
        state.atoms.push({
            id: 's1', name: 'B₂',
            localPos: new Vector3D(0, -BOND_LENGTH / 3, (2 * Math.sqrt(2) * BOND_LENGTH) / 3),
            en: enSurr[1], color: ATOM_COLORS.surrounding[1], radius: 18
        });
        state.atoms.push({
            id: 's2', name: 'B₃',
            localPos: new Vector3D((Math.sqrt(6) * BOND_LENGTH) / 3, -BOND_LENGTH / 3, -(Math.sqrt(2) * BOND_LENGTH) / 3),
            en: enSurr[2], color: ATOM_COLORS.surrounding[2], radius: 18
        });
        state.atoms.push({
            id: 's3', name: 'B₄',
            localPos: new Vector3D(-(Math.sqrt(6) * BOND_LENGTH) / 3, -BOND_LENGTH / 3, -(Math.sqrt(2) * BOND_LENGTH) / 3),
            en: enSurr[3], color: ATOM_COLORS.surrounding[3], radius: 18
        });
    }
}

// Formatted Time Helper (KakaoTalk message timestamp)
function getFormattedTime() {
    const now = new Date();
    let hours = now.getHours();
    const minutes = now.getMinutes().toString().padStart(2, '0');
    const ampm = hours >= 12 ? '오후' : '오전';
    hours = hours % 12;
    hours = hours ? hours : 12; // 0 should be 12
    return `${ampm} ${hours}:${minutes}`;
}

// Append messages to Chat UI
const dynamicChatContainer = document.getElementById('dynamic-chat-messages');
const chatViewport = document.getElementById('chat-viewport');

function addChatMessage(sender, text) {
    const msgDiv = document.createElement('div');
    msgDiv.className = `chat-message ${sender}`;
    
    const timeStr = getFormattedTime();
    
    if (sender === 'self') {
        msgDiv.innerHTML = `
            <div class="message-content-wrapper">
                <div class="message-row">
                    <span class="chat-timestamp">${timeStr}</span>
                    <div class="bubble bubble-mine">${text}</div>
                </div>
            </div>
        `;
    } else {
        msgDiv.innerHTML = `
            <div class="chat-avatar" style="font-size: 11px; font-weight: bold; background: var(--color-primary); color: #000000; border: 1px solid rgba(0,0,0,0.1);">BOT</div>
            <div class="message-content-wrapper">
                <div class="sender-name">화학 챗봇</div>
                <div class="message-row">
                    <div class="bubble bubble-other">${text}</div>
                    <span class="chat-timestamp">${timeStr}</span>
                </div>
            </div>
        `;
    }

    dynamicChatContainer.appendChild(msgDiv);
    
    // Auto-scroll
    setTimeout(() => {
        chatViewport.scrollTop = chatViewport.scrollHeight;
    }, 50);
}

// Active explanations based on current chemical configurations
function getPolarityExplanation(preset, enCentral, enSurr, isPolar) {
    if (preset === 'linear') {
        if (!isPolar) {
            return `선형 분자는 중심에서 양쪽 주변 원자로 당기는 힘이 대칭적으로 상쇄돼요. 그래서 알짜 쌍극자 모멘트가 0인 <strong>무극성 분자</strong>가 된답니다!`;
        } else {
            return `좌우 주변 원자의 전기음성도(${enSurr[0]} vs ${enSurr[1]})가 서로 달라서 균형이 깨졌어요. 전자가 비대칭으로 치우쳐 <strong>극성 분자</strong>가 되었네요!`;
        }
    } else if (preset === 'bent') {
        return `굽은형 분자는 대칭적으로 당겨도 굽어 있는 결합각(104.5°) 때문에 벡터 합이 0이 되지 않아요. 그래서 항상 알짜 극성을 띠는 <strong>극성 분자</strong>가 된답니다.`;
    } else if (preset === 'planar') {
        if (!isPolar) {
            return `평면삼각형은 세 방향으로 120° 각도로 고르게 전자를 잡아당겨서 힘이 완벽히 상쇄되는 <strong>무극성 분자</strong> 상태입니다!`;
        } else {
            return `주변 원자들의 전기음성도가 균일하지 않아서 삼각형 평면 내의 힘의 균형이 깨졌어요. 결국 상쇄되지 않은 알짜 극성이 남는 <strong>극성 분자</strong>가 되었어요.`;
        }
    } else if (preset === 'tetrahedral') {
        if (!isPolar) {
            return `정사면체는 3차원 공간에서 4개의 대칭축을 따라 힘이 고르게 퍼져서 알짜 모멘트가 0인 <strong>무극성 분자</strong>를 이룹니다.`;
        } else {
            return `어느 하나의 주변 원소 전기음성도가 달라지면서 대칭축의 균형이 붕괴되어, 3차원 쌍극자 모멘트 벡터가 한쪽으로 기울어 <strong>극성 분자</strong>가 되었습니다.`;
        }
    }
    return '';
}

// Debounce helper for slider changes
let sliderDebounceTimeout = null;
function handleSliderChangeAction(elementName, newValue) {
    if (sliderDebounceTimeout) clearTimeout(sliderDebounceTimeout);
    
    sliderDebounceTimeout = setTimeout(() => {
        addChatMessage('self', `${elementName}의 전기음성도를 ${newValue}로 변경했어요.`);
        
        const enCentral = state.electronegativities.central;
        const enSurr = state.electronegativities.surrounding;
        const netMag = state.netDipole.mag();
        const isPolar = netMag > 0.15;
        
        const explanation = getPolarityExplanation(state.currentPreset, enCentral, enSurr, isPolar);
        
        addChatMessage('other', `현재 알짜 쌍극자 모멘트 합은 <strong>${netMag.toFixed(2)} D</strong> 입니다. ${explanation}`);
    }, 1000);
}

// Generate electronegativity slider controls dynamically
function buildSliders() {
    const container = document.getElementById('atoms-sliders-container');
    container.innerHTML = '';

    // Central Atom slider
    createSlider(container, '중심 원소 A', 'central', state.electronegativities.central, ATOM_COLORS.central);

    // Surrounding Atoms sliders based on preset
    const preset = state.currentPreset;
    let numSurrounding = 2;
    if (preset === 'planar') numSurrounding = 3;
    if (preset === 'tetrahedral') numSurrounding = 4;

    for (let i = 0; i < numSurrounding; i++) {
        createSlider(
            container, 
            `주변 원소 B${i+1}`, 
            `surrounding-${i}`, 
            state.electronegativities.surrounding[i], 
            ATOM_COLORS.surrounding[i]
        );
    }
}

function createSlider(parent, labelText, id, value, color) {
    const group = document.createElement('div');
    group.className = 'slider-group';

    const info = document.createElement('div');
    info.className = 'slider-info';

    const label = document.createElement('span');
    label.className = 'slider-label';
    
    const indicator = document.createElement('span');
    indicator.className = 'color-indicator';
    indicator.style.backgroundColor = color;
    
    label.appendChild(indicator);
    label.appendChild(document.createTextNode(labelText));

    const valDisplay = document.createElement('span');
    valDisplay.className = 'slider-value';
    valDisplay.id = `val-display-${id}`;
    valDisplay.innerText = value.toFixed(1);

    info.appendChild(label);
    info.appendChild(valDisplay);

    const controlRow = document.createElement('div');
    controlRow.className = 'slider-control-row';

    const slider = document.createElement('input');
    slider.type = 'range';
    slider.min = '2.0';
    slider.max = '4.0';
    slider.step = '0.1';
    slider.value = value;
    slider.id = `slider-${id}`;

    slider.addEventListener('input', (e) => {
        const val = parseFloat(e.target.value);
        valDisplay.innerText = val.toFixed(1);
        
        if (id === 'central') {
            state.electronegativities.central = val;
        } else {
            const index = parseInt(id.split('-')[1]);
            state.electronegativities.surrounding[index] = val;
        }

        updateMoleculeStructure();
        calculatePolarity();
        
        // Notify chatbot
        handleSliderChangeAction(labelText, val.toFixed(1));
    });

    controlRow.appendChild(slider);
    group.appendChild(info);
    group.appendChild(controlRow);
    parent.appendChild(group);
}

// Calculate dipole moments and update UI
let currentNetDipoleMag = 0;
function calculatePolarity() {
    const centralAtom = state.atoms[0];
    const surrAtoms = state.atoms.slice(1);
    
    let netDipole = new Vector3D(0, 0, 0);
    
    surrAtoms.forEach(atom => {
        const bondVec = atom.localPos.sub(centralAtom.localPos);
        const bondDir = bondVec.normalize();
        const deltaEN = atom.en - centralAtom.en;
        
        const dipoleMag = deltaEN;
        atom.bondDipole = bondDir.mult(dipoleMag);
        
        netDipole = netDipole.add(atom.bondDipole);
    });
    
    state.netDipole = netDipole;
    currentNetDipoleMag = netDipole.mag();
    
    // Update labels and progress bar
    const netDipoleVal = document.getElementById('net-dipole-value');
    const netDipoleFill = document.getElementById('net-dipole-fill');
    const statusBadge = document.getElementById('polarity-status');

    netDipoleVal.innerText = `${currentNetDipoleMag.toFixed(2)} D`;
    
    const maxPossibleDipole = 4.0; 
    const percent = Math.min(100, (currentNetDipoleMag / maxPossibleDipole) * 100);
    netDipoleFill.style.width = `${percent}%`;

    const isPolar = currentNetDipoleMag > 0.15;
    
    if (isPolar) {
        statusBadge.innerText = '극성 분자';
        statusBadge.className = 'kakao-badge-tag polar';
    } else {
        statusBadge.innerText = '무극성 분자';
        statusBadge.className = 'kakao-badge-tag';
    }
}

// Setup Canvas and Rendering Loop
const canvas = document.getElementById('sim-canvas');
const ctx = canvas.getContext('2d');

function resizeCanvas() {
    const rect = canvas.parentElement.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = rect.height;
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// Mouse drag rotation controls
canvas.addEventListener('mousedown', (e) => {
    state.drag.isDragging = true;
    state.drag.startX = e.clientX;
    state.drag.startY = e.clientY;
});

window.addEventListener('mouseup', () => {
    state.drag.isDragging = false;
});

window.addEventListener('mousemove', (e) => {
    if (!state.drag.isDragging) return;
    if (state.electricField) {
        state.moleculeRotationVelocity = new Vector3D(0, 0, 0);
    }
    const dx = e.clientX - state.drag.startX;
    const dy = e.clientY - state.drag.startY;
    state.rotation.y += dx * 0.5;
    state.rotation.x += dy * 0.5;
    state.drag.startX = e.clientX;
    state.drag.startY = e.clientY;
});

// Touch controls for mobile
canvas.addEventListener('touchstart', (e) => {
    if (e.touches.length === 1) {
        state.drag.isDragging = true;
        state.drag.startX = e.touches[0].clientX;
        state.drag.startY = e.touches[0].clientY;
    }
});

window.addEventListener('touchend', () => {
    state.drag.isDragging = false;
});

window.addEventListener('touchmove', (e) => {
    if (!state.drag.isDragging || e.touches.length !== 1) return;
    const dx = e.touches[0].clientX - state.drag.startX;
    const dy = e.touches[0].clientY - state.drag.startY;
    state.rotation.y += dx * 0.5;
    state.rotation.x += dy * 0.5;
    state.drag.startX = e.touches[0].clientX;
    state.drag.startY = e.touches[0].clientY;
});

// Electric Field and Microwave Physics Loop
function updatePhysics() {
    // 1. Electric Field alignment
    if (state.electricField && state.netDipole && currentNetDipoleMag > 0.15 && !state.microwave) {
        let rotatedDipole = state.netDipole.clone()
            .rotateY(state.rotation.y)
            .rotateX(state.rotation.x);
            
        const torqueZ = -rotatedDipole.x * 0.08 * currentNetDipoleMag;
        const torqueX = rotatedDipole.z * 0.08 * currentNetDipoleMag;
        
        state.moleculeRotationVelocity.z = (state.moleculeRotationVelocity.z + torqueZ) * 0.88;
        state.moleculeRotationVelocity.x = (state.moleculeRotationVelocity.x + torqueX) * 0.88;
        
        state.rotation.y += state.moleculeRotationVelocity.z;
        state.rotation.x += state.moleculeRotationVelocity.x;
    }

    // 2. Microwave Heating physics
    const isPolar = currentNetDipoleMag > 0.15;
    if (state.microwave) {
        if (isPolar) {
            // Rapid oscillation representing microwave wave absorption
            const time = Date.now() / 12;
            state.rotation.y += Math.sin(time) * 2.8 * currentNetDipoleMag;
            state.rotation.x += Math.cos(time * 0.8) * 2.0 * currentNetDipoleMag;

            // Heat up
            state.temperature = Math.min(100.0, state.temperature + 0.15 * currentNetDipoleMag);

            // Emit sparks/particles
            if (Math.random() < 0.4) {
                const angle = Math.random() * Math.PI * 2;
                const speed = 2 + Math.random() * 3;
                state.particles.push({
                    x: canvas.width / 2 + (Math.random() - 0.5) * 40,
                    y: canvas.height / 2 + (Math.random() - 0.5) * 40,
                    vx: Math.cos(angle) * speed,
                    vy: Math.sin(angle) * speed - 1, // slight upward float
                    life: 1.0, // goes 1.0 to 0.0
                    decay: 0.02 + Math.random() * 0.03,
                    color: `hsl(${340 + Math.random() * 30}, 100%, ${60 + Math.random() * 20}%)` // Hot pink sparks
                });
            }
        } else {
            // Cool down since non-polar doesn't absorb microwave
            state.temperature = Math.max(20.0, state.temperature - 0.05);
        }
    } else {
        // Cool down to room temperature
        state.temperature = Math.max(20.0, state.temperature - 0.1);
    }

    // Update particles
    state.particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.life -= p.decay;
    });
    state.particles = state.particles.filter(p => p.life > 0);

    // Update UI Elements
    const tempVal = document.getElementById('temperature-value');
    const tempFill = document.getElementById('temperature-fill');
    if (tempVal && tempFill) {
        tempVal.innerText = `${state.temperature.toFixed(1)} °C`;
        const percent = ((state.temperature - 20) / 80) * 100;
        tempFill.style.width = `${percent}%`;
    }
}

// 3D Rendering of Molecule
function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    
    // Draw Background Electric Field Lines
    if (state.electricField) {
        ctx.save();
        ctx.strokeStyle = 'rgba(33, 150, 243, 0.08)';
        ctx.lineWidth = 1.5;
        const spacing = 35;
        const dashOffset = (Date.now() / 25) % spacing;
        
        for (let x = spacing / 2; x < canvas.width; x += spacing) {
            ctx.beginPath();
            ctx.setLineDash([6, 6]);
            ctx.lineDashOffset = dashOffset;
            ctx.moveTo(x, 0);
            ctx.lineTo(x, canvas.height);
            ctx.stroke();
        }
        ctx.restore();
    }

    // Draw Background Microwave Waves
    if (state.microwave) {
        ctx.save();
        ctx.strokeStyle = 'rgba(218, 112, 214, 0.18)'; 
        ctx.lineWidth = 3;
        const speed = Date.now() * 0.012;
        
        // Sine wave 1
        ctx.beginPath();
        for (let x = 0; x < canvas.width; x += 5) {
            const y = centerY + Math.sin(x * 0.025 + speed) * 40;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.stroke();
        
        // Sine wave 2 (Phase shifted)
        ctx.strokeStyle = 'rgba(255, 117, 143, 0.12)'; 
        ctx.beginPath();
        for (let x = 0; x < canvas.width; x += 5) {
            const y = centerY + Math.sin(x * 0.02 - speed + Math.PI) * 30;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.restore();
    }

    const projectedAtoms = state.atoms.map(atom => {
        let pos = atom.localPos.clone();
        pos = pos.rotateY(state.rotation.y).rotateX(state.rotation.x);
        return {
            ...atom,
            projPos: pos,
            screenX: centerX + pos.x,
            screenY: centerY + pos.y
        };
    });

    // 2. Electrostatic polarity cloud (Charge Density Gradient Glow)
    if (currentNetDipoleMag > 0.15) {
        let plusCenter = new Vector3D();
        let minusCenter = new Vector3D();
        let plusWeight = 0;
        let minusWeight = 0;

        projectedAtoms.forEach(atom => {
            const delta = atom.en - state.electronegativities.central;
            if (delta < 0 || (atom.id === 'central' && delta === 0)) {
                plusCenter = plusCenter.add(atom.projPos);
                plusWeight++;
            } else {
                minusCenter = minusCenter.add(atom.projPos);
                minusWeight++;
            }
        });

        if (plusWeight > 0) plusCenter = plusCenter.div(plusWeight);
        if (minusWeight > 0) minusCenter = minusCenter.div(minusWeight);

        const scrPlusX = centerX + plusCenter.x;
        const scrPlusY = centerY + plusCenter.y;
        const scrMinusX = centerX + minusCenter.x;
        const scrMinusY = centerY + minusCenter.y;

        ctx.save();
        ctx.globalCompositeOperation = 'multiply'; // Softer mixing in light backgrounds
        
        // Blue Glow for delta+ (양전하)
        const radGradPlus = ctx.createRadialGradient(scrPlusX, scrPlusY, 5, scrPlusX, scrPlusY, BOND_LENGTH * 1.4);
        radGradPlus.addColorStop(0, 'rgba(33, 150, 243, 0.14)');
        radGradPlus.addColorStop(1, 'rgba(33, 150, 243, 0)');
        ctx.fillStyle = radGradPlus;
        ctx.beginPath();
        ctx.arc(scrPlusX, scrPlusY, BOND_LENGTH * 1.4, 0, Math.PI * 2);
        ctx.fill();

        // Red Glow for delta- (음전하)
        const radGradMinus = ctx.createRadialGradient(scrMinusX, scrMinusY, 5, scrMinusX, scrMinusY, BOND_LENGTH * 1.4);
        radGradMinus.addColorStop(0, 'rgba(224, 32, 0, 0.14)');
        radGradMinus.addColorStop(1, 'rgba(224, 32, 0, 0)');
        ctx.fillStyle = radGradMinus;
        ctx.beginPath();
        ctx.arc(scrMinusX, scrMinusY, BOND_LENGTH * 1.4, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }

    // Depth Sorting
    const renderElements = [];
    const centralAtomProj = projectedAtoms[0];

    for (let i = 1; i < projectedAtoms.length; i++) {
        const surrAtomProj = projectedAtoms[i];
        renderElements.push({
            type: 'bond',
            z: (centralAtomProj.projPos.z + surrAtomProj.projPos.z) / 2,
            from: centralAtomProj,
            to: surrAtomProj
        });
    }

    projectedAtoms.forEach(atom => {
        renderElements.push({
            type: 'atom',
            z: atom.projPos.z,
            atomData: atom
        });
    });

    renderElements.sort((a, b) => a.z - b.z);

    renderElements.forEach(elem => {
        if (elem.type === 'bond') {
            drawBond(elem.from, elem.to);
        } else if (elem.type === 'atom') {
            drawAtom(elem.atomData);
        }
    });

    // Draw Individual Bond Dipoles
    projectedAtoms.slice(1).forEach(atom => {
        if (atom.bondDipole && atom.bondDipole.mag() > 0.05) {
            const start = atom.en > state.electronegativities.central ? centralAtomProj : atom;
            const end = atom.en > state.electronegativities.central ? atom : centralAtomProj;
            
            drawArrow(
                centerX + start.projPos.x + (end.projPos.x - start.projPos.x) * 0.2,
                centerY + start.projPos.y + (end.projPos.y - start.projPos.y) * 0.2,
                centerX + start.projPos.x + (end.projPos.x - start.projPos.x) * 0.8,
                centerY + start.projPos.y + (end.projPos.y - start.projPos.y) * 0.8,
                'rgba(155, 89, 182, 0.7)', 
                2.5,
                ''
            );
        }
    });

    // Draw Molecular Net Dipole Moment Vector (Kakao Yellow / Red Highlight)
    if (state.netDipole && currentNetDipoleMag > 0.1) {
        let netDipoleRotated = state.netDipole.clone()
            .rotateY(state.rotation.y)
            .rotateX(state.rotation.x);
            
        const vecScale = 40; 
        const startX = centerX;
        const startY = centerY;
        const endX = centerX + netDipoleRotated.x * vecScale;
        const endY = centerY + netDipoleRotated.y * vecScale;

        drawArrow(startX, startY, endX, endY, '#e02000', 5, '알짜 쌍극자', true);
    }

    // 3. Draw Particles/Sparks
    state.particles.forEach(p => {
        ctx.save();
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 8;
        ctx.globalAlpha = p.life;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 4 * p.life, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    });
}

function drawBond(fromAtom, toAtom) {
    ctx.save();
    ctx.strokeStyle = '#bdc3c7'; // Flat gray bond line
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(fromAtom.screenX, fromAtom.screenY);
    ctx.lineTo(toAtom.screenX, toAtom.screenY);
    ctx.stroke();
    ctx.restore();
}

function drawAtom(atom) {
    ctx.save();
    const scale = 1 + (atom.projPos.z / 350); 
    const radius = Math.max(8, atom.radius * scale);
    
    // Soft radial shader
    const grad = ctx.createRadialGradient(
        atom.screenX - radius * 0.2,
        atom.screenY - radius * 0.2,
        radius * 0.1,
        atom.screenX,
        atom.screenY,
        radius
    );
    
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.4, atom.color);
    grad.addColorStop(1, darkenColor(atom.color, 30));
    
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(atom.screenX, atom.screenY, radius, 0, Math.PI * 2);
    ctx.fill();

    // Label
    ctx.fillStyle = '#ffffff';
    ctx.font = `bold ${Math.max(9, 11 * scale)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(atom.name, atom.screenX, atom.screenY);

    // Charge Sign
    const deltaEN = atom.en - state.electronegativities.central;
    let chargeSymbol = '';
    let chargeColor = '';
    
    if (atom.id === 'central') {
        let sumDelta = 0;
        state.atoms.slice(1).forEach(a => sumDelta += (a.en - atom.en));
        if (sumDelta > 0.1) {
            chargeSymbol = 'δ+';
            chargeColor = '#2196f3';
        } else if (sumDelta < -0.1) {
            chargeSymbol = 'δ-';
            chargeColor = '#e02000';
        }
    } else {
        if (deltaEN > 0.1) {
            chargeSymbol = 'δ-';
            chargeColor = '#e02000';
        } else if (deltaEN < -0.1) {
            chargeSymbol = 'δ+';
            chargeColor = '#2196f3';
        }
    }

    if (chargeSymbol) {
        ctx.fillStyle = chargeColor;
        ctx.font = `bold ${Math.max(8, 10 * scale)}px sans-serif`;
        ctx.fillText(chargeSymbol, atom.screenX, atom.screenY - radius - 6);
    }
    
    ctx.restore();
}

function drawArrow(fromx, fromy, tox, toy, color, width, label, glow = false) {
    const headlen = width * 2.5;
    const dx = tox - fromx;
    const dy = toy - fromy;
    const angle = Math.atan2(dy, dx);
    
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    
    ctx.beginPath();
    ctx.moveTo(fromx, fromy);
    ctx.lineTo(tox - Math.cos(angle) * (headlen / 2), toy - Math.sin(angle) * (headlen / 2));
    ctx.stroke();
    
    ctx.beginPath();
    ctx.moveTo(tox, toy);
    ctx.lineTo(tox - headlen * Math.cos(angle - Math.PI / 6), toy - headlen * Math.sin(angle - Math.PI / 6));
    ctx.lineTo(tox - headlen * Math.cos(angle + Math.PI / 6), toy - headlen * Math.sin(angle + Math.PI / 6));
    ctx.closePath();
    ctx.fill();

    if (label) {
        ctx.fillStyle = '#222222';
        ctx.font = 'bold 10px sans-serif';
        ctx.fillText(label, tox + Math.cos(angle) * 8, toy + Math.sin(angle) * 8);
    }

    ctx.restore();
}

function darkenColor(hex, percent) {
    let num = parseInt(hex.replace("#",""), 16),
    amt = Math.round(2.55 * percent),
    R = (num >> 16) - amt,
    G = (num >> 8 & 0x00FF) - amt,
    B = (num & 0x0000FF) - amt;
    return "#" + (0x1000000 + (R<0?0:R>255?255:R)*0x10000 + (G<0?0:G>255?255:G)*0x100 + (B<0?0:B>255?255:B)).toString(16).slice(1);
}

// Preset button handlers
document.querySelectorAll('.preset-tab-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        const targetBtn = e.currentTarget;
        document.querySelectorAll('.preset-tab-btn').forEach(b => b.classList.remove('active'));
        targetBtn.classList.add('active');
        
        const nextPreset = targetBtn.dataset.preset;
        state.currentPreset = nextPreset;
        state.moleculeRotationVelocity = new Vector3D(0, 0, 0);

        updateMoleculeStructure();
        buildSliders();
        calculatePolarity();

        // Print preset change to chat
        const nameMap = { 'linear': '선형', 'bent': '굽은형', 'planar': '평면삼각형', 'tetrahedral': '정사면체' };
        addChatMessage('self', `분자 구조를 '${nameMap[nextPreset]}'으로 변경했어요.`);
        
        const isPolar = state.netDipole.mag() > 0.15;
        const explanation = getPolarityExplanation(nextPreset, state.electronegativities.central, state.electronegativities.surrounding, isPolar);
        addChatMessage('other', `'${nameMap[nextPreset]}' 뼈대 데이터를 세팅했어요! ${explanation}`);
    });
});

// Electric Field Toggle Button
const btnToggleEf = document.getElementById('btn-toggle-ef');
btnToggleEf.addEventListener('click', () => {
    state.electricField = !state.electricField;
    const canvasContainer = document.querySelector('.canvas-container');

    if (state.electricField) {
        btnToggleEf.classList.add('active');
        btnToggleEf.innerText = '전기장 끄기';
        canvasContainer.classList.add('electric-field-active');
        
        addChatMessage('self', '전기장(Electric Field)을 켰어요.');
        
        const isPolar = state.netDipole.mag() > 0.15;
        if (isPolar) {
            addChatMessage('other', '전기장이 들어왔어요! 극성을 띤 이 분자는 정전기 인력과 토크를 받아 양극(+)과 음극(-) 방향에 맞춰 회전하여 정렬하게 됩니다.');
        } else {
            addChatMessage('other', '전기장이 들어왔지만, 이 분자는 무극성이에요. 알짜 쌍극자가 0이기 때문에 전기장 속에서도 방향을 잃지 않고 회전하지 않아요.');
        }
    } else {
        btnToggleEf.classList.remove('active');
        btnToggleEf.innerText = '전기장 켜기';
        canvasContainer.classList.remove('electric-field-active');
        state.moleculeRotationVelocity = new Vector3D(0, 0, 0);
        
        addChatMessage('self', '전기장을 껐어요.');
    }
});

// Microwave Toggle Button
const btnToggleMw = document.getElementById('btn-toggle-mw');
btnToggleMw.addEventListener('click', () => {
    state.microwave = !state.microwave;
    
    if (state.microwave) {
        btnToggleMw.classList.add('active');
        btnToggleMw.innerText = '마이크로파 끄기';
        
        addChatMessage('self', '마이크로파(Microwave) 가열을 시작했어요.');
        
        const isPolar = state.netDipole.mag() > 0.15;
        if (isPolar) {
            addChatMessage('other', '마이크로파가 방출됩니다! 극성 분자가 교차하는 전자기장 파동에 맞추어 매우 빠르게 흔들리며 온도를 올리기 시작해요. (이것이 바로 전자레인지의 가열 원리랍니다!)');
        } else {
            addChatMessage('other', '마이크로파를 비추었지만, 이 분자는 대칭형 무극성 분자입니다. 알짜 쌍극자가 존재하지 않아 전자기파 파동에 반응하지 못하고 열이 발생하지 않아요!');
        }
    } else {
        btnToggleMw.classList.remove('active');
        btnToggleMw.innerText = '마이크로파 켜기';
        addChatMessage('self', '마이크로파 가열을 껐어요.');
    }
});

// Reset view button
document.getElementById('btn-reset-view').addEventListener('click', () => {
    state.rotation.x = 15;
    state.rotation.y = -30;
    state.moleculeRotationVelocity = new Vector3D(0, 0, 0);
});

// Animation Frame
function animate() {
    updatePhysics();
    draw();
    requestAnimationFrame(animate);
}

// Initial Run
updateMoleculeStructure();
buildSliders();
calculatePolarity();
animate();
