const imageInput = document.getElementById("imageInput");
const downloadButton = document.getElementById("downloadButton");
const canvas = document.getElementById("hologramCanvas");
const ctx = canvas.getContext("2d");
const intensitySlider = document.getElementById("intensitySlider");
const scanlineSlider = document.getElementById("scanlineSlider");
const glitchSlider = document.getElementById("glitchSlider");

let uploadedImage = null;
let animationFrame = 0;

imageInput.addEventListener("change", function () {
    const file = imageInput.files[0];

    if (!file) return;

    const reader = new FileReader();

    reader.onload = function (event) {
        uploadedImage = new Image();

        uploadedImage.onload = function () {
            downloadButton.disabled = false;
            animateHologram();
        };

        uploadedImage.src = event.target.result;
    };

    reader.readAsDataURL(file);
});

function animateHologram() {
    if (!uploadedImage) return;

    animationFrame++;

    drawHologram();

    requestAnimationFrame(animateHologram);
}

function drawHologram() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "black";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const scale = Math.min(
        canvas.width / uploadedImage.width,
        canvas.height / uploadedImage.height
    );

    const imgWidth = uploadedImage.width * scale;
    const imgHeight = uploadedImage.height * scale;

    const x = (canvas.width - imgWidth) / 2;
    const y = (canvas.height - imgHeight) / 2;

    // jemné glitch posunutie
    const glitchStrength = Number(glitchSlider.value);
    const glitchOffset = Math.sin(animationFrame * 0.12) * (glitchStrength / 10);

    ctx.save();

    ctx.globalAlpha = 0.68 + Math.sin(animationFrame * 0.08) * 0.12;

    ctx.drawImage(uploadedImage, x + glitchOffset, y, imgWidth, imgHeight);

    // cyan hologram glow
    ctx.globalCompositeOperation = "lighter";

    ctx.drawImage(
        uploadedImage,
        x + glitchOffset + 3,
        y,
        imgWidth,
        imgHeight
    );

ctx.globalCompositeOperation = "source-over";

    ctx.restore();

    applyBlueHologramFilter();

    drawScanLines();

    drawGlitchLines();

    drawGlowFrame();
}

function applyBlueHologramFilter() {
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;

    for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];

        const brightness = (r + g + b) / 3;

        const intensity = Number(intensitySlider.value);

        data[i] = brightness * 0.05 * intensity;
        data[i + 1] = brightness * 1.1 * intensity;
        data[i + 2] = brightness * 1.8 * intensity;
    }

    ctx.putImageData(imageData, 0, 0);
}

function drawScanLines() {
    ctx.save();

    ctx.globalAlpha = Number(scanlineSlider.value);
    ctx.strokeStyle = "#66ccff";
    ctx.lineWidth = 1;

    for (let y = 0; y < canvas.height; y += 8) {
        ctx.beginPath();
        ctx.moveTo(0, y + (animationFrame % 8));
        ctx.lineTo(canvas.width, y + (animationFrame % 8));
        ctx.stroke();
    }

    ctx.restore();
}

function drawGlitchLines() {
    ctx.save();

    for (let i = 0; i < 6; i++) {
        const y = Math.random() * canvas.height;
        const height = 2 + Math.random() * 8;
        const offset = (Math.random() - 0.5) * 30;

        ctx.globalAlpha = 0.12;
        ctx.fillStyle = "#66ccff";
        ctx.fillRect(offset, y, canvas.width, height);
    }

    ctx.restore();
}

function drawGlowFrame() {
    ctx.save();

    ctx.strokeStyle = "#66ccff";
    ctx.lineWidth = 4;
    ctx.shadowBlur = 25;
    ctx.shadowColor = "#66ccff";

    ctx.strokeRect(20, 20, canvas.width - 40, canvas.height - 40);

    ctx.restore();
}

downloadButton.addEventListener("click", function () {
    const link = document.createElement("a");

    link.download = "hologram_result.png";
    link.href = canvas.toDataURL("image/png");

    link.click();
});