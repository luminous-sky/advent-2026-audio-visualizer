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

// 80vw by 60vh
canvas.width = Math.max(MIN_WIDTH, (window.innerWidth * 8) / 10);
canvas.height = Math.max(MIN_HEIGHT, (window.innerHeight * 6) / 10);

let ctx = canvas.getContext("2d");
ctx.fillStyle = "white";

window.onresize = () => {
    canvas.width = Math.max(MIN_WIDTH, (window.innerWidth * 8) / 10);
    canvas.height = Math.max(MIN_HEIGHT, (window.innerHeight * 6) / 10);

    ctx = canvas.getContext("2d");
    ctx.fillStyle = "white";
}


const BIN_COUNT = 128;

function draw() {
    analyzer.getByteFrequencyData(data);

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const barWidth = canvas.width / data.length;

    for (let i = 0; i < data.length; i++) {
        // Adjust the height so that later frequencies appear higher
        let adjustment = (Math.log(i) / Math.log(data.length)) + (i / data.length);
        adjustment /= 2.0;

        // Fit the height to the canvas
        let height = data[i] * adjustment;
        height = (height / 255) * canvas.height;

        ctx.fillRect(
            i * barWidth,
            canvas.height - height,
            barWidth - 1,
            height
        );
    }

    // Keep draw function running
    requestAnimationFrame(draw);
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
