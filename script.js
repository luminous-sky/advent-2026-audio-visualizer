const file = document.getElementById("file");
const audio = document.getElementById("audio");

const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
ctx.fillStyle = "white";


// Check for any already loaded files after reloading
if (file.files.length > 0) {
    audio.src = URL.createObjectURL(file.files[0]);
}

file.onchange = () => {
    if (!file.files.length) return;
    audio.src = URL.createObjectURL(file.files[0]);
};


const BIN_COUNT = 64;

function draw() {
    analyzer.getByteFrequencyData(data);

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const barWidth = canvas.width / data.length;

    for (let i = 0; i < data.length; i++) {
        const height = data[i];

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

        data = new Uint8Array(analyzer.frequencyBinCount);

        draw();
    }

    audioCtx.resume();
};
