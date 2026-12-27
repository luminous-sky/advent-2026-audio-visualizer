const file = document.getElementById("file");
const audio = document.getElementById("audio");

// Check for any already loaded files after reloading
if (file.files.length > 0) {
    audio.src = URL.createObjectURL(file.files[0]);
}

file.onchange = () => {
    if (!file.files.length) return;
    audio.src = URL.createObjectURL(file.files[0]);
};


const MIN_WIDTH = 800;
const MIN_HEIGHT = 300;
const canvas = document.getElementById("canvas");

// 80vw by 80vh
canvas.width = Math.max(MIN_WIDTH, (window.innerWidth * 8) / 10);
canvas.height = Math.max(MIN_HEIGHT, (window.innerHeight * 8) / 10);

let ctx = canvas.getContext("2d");
ctx.fillStyle = "white";
ctx.strokeStyle = "white";
ctx.lineWidth = 3;

window.onresize = () => {
    canvas.width = Math.max(MIN_WIDTH, (window.innerWidth * 8) / 10);
    canvas.height = Math.max(MIN_HEIGHT, (window.innerHeight * 8) / 10);

    ctx = canvas.getContext("2d");
    ctx.fillStyle = "white";
    ctx.strokeStyle = "white";
    ctx.lineWidth = 3;
}


const BIN_COUNT = 16;

let innerRotation = 0.0;
function draw() {
    analyzer.getByteFrequencyData(data);

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const barWidth = 4;
    const innerCount = 12;
    
    const radius = 50;
    const baseAngle = Math.PI / 2;
    const angleOffset = 2*Math.PI / data.length;
    const innerOffset = Math.PI*(radius-10) / innerCount;

    // Visualizer
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate(baseAngle);
    ctx.translate(-canvas.width / 2, -canvas.height / 2);
    for (let i = 0; i < data.length; i++) {
        // Adjust the height so that later frequencies appear higher
        adjustment = (Math.log(i + data.length/2) / Math.log(data.length)) + (i / data.length);
        adjustment /= 2.5;
        
        // Fit the height to the canvas
        let height = data[i] * adjustment;
        height = (height / 255) * 0.8*canvas.height;
        
        ctx.fillRect(
            (canvas.width / 2) + radius,
            (canvas.height / 2),
            height,
            barWidth
        );

        ctx.translate(canvas.width / 2, canvas.height / 2);
        ctx.rotate(angleOffset);
        ctx.translate(-canvas.width / 2, -canvas.height / 2);
    }

    ctx.setTransform(1, 0, 0, 1, 0, 0);

    // Inner circle
    ctx.beginPath();
    ctx.ellipse(canvas.width / 2, canvas.height / 2, radius-15, radius-15, 0, 0, 2*Math.PI);
    ctx.closePath();
    ctx.fill();
    
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate(baseAngle + innerRotation);
    ctx.translate(-canvas.width / 2, -canvas.height / 2);
    
    ctx.beginPath();
    ctx.setLineDash([innerOffset]);
    ctx.arc(canvas.width / 2, canvas.height / 2, radius-10, 0, 2*Math.PI);
    ctx.closePath();
    ctx.stroke();
    
    if (!audio.paused) innerRotation += 0.005;

    ctx.setTransform(1, 0, 0, 1, 0, 0);

    // Draw other objects
    drawExternal();

    // Keep draw function running
    requestAnimationFrame(draw);
}

function vwToPx(vw) {
    return canvas.width * (vw / 100);
}

function vhToPx(vh) {
    return canvas.height * (vh / 100);
}

function drawExternal() {
    let smallSamples = [];
    for (let i = 0; i < data.length; i += data.length / 4) {
        let total = 0;
        for (let j = i; j < i + (data.length / 4); j++) {
            total += data[j];
        }
        total /= (data.length / 4);

        smallSamples.push(total);
    }

    ctx.save();

    // Temporarily update drawing settings
    ctx.fillStyle = "yellow";
    ctx.strokeStyle = "yellow";

    let positions = [
        vwToPx(25), vhToPx(83),
        vwToPx(45), vhToPx(95),
        vwToPx(55), vhToPx(87),
        vwToPx(75), vhToPx(80),
    ];

    for (let i = 0; i < smallSamples.length; i++) {
        if (!smallSamples[i]) continue;

        ctx.beginPath();
        ctx.ellipse(positions[2*i], positions[2*i + 1], smallSamples[i] / 12, smallSamples[i] / 12, 0, 0, 2*Math.PI);
        ctx.closePath();
        ctx.fill();
    }

    ctx.restore();
}

let audioCtx = null;
let analyzer = null;
let data = null;

audio.onplay = () => {
    if (!audioCtx) {
        audioCtx = new AudioContext();

        const source = audioCtx.createMediaElementSource(audio);
        analyzer = audioCtx.createAnalyser();

        source.connect(analyzer);
        analyzer.connect(audioCtx.destination);

        analyzer.fftSize = BIN_COUNT*2;
        analyzer.smoothingTimeConstant = 0.9;

        data = new Uint8Array(analyzer.frequencyBinCount);

        draw();
    }

    audioCtx.resume();
};
