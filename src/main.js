
import { FFmpeg } from "@ffmpeg/ffmpeg";
import { fetchFile, toBlobURL } from "@ffmpeg/util";

const ffmpeg = new FFmpeg();
let loaded = false;

async function loadFFmpeg() {
  if (loaded) return;

  const baseURL =
    "https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.6/dist/umd";

  await ffmpeg.load({status.textContent = "FFmpeg yükleniyor...";
    coreURL: await toBlobURL(
      `${baseURL}/ffmpeg-core.js`,
      "text/javascript"
    ),
    wasmURL: await toBlobURL(
      `${baseURL}/ffmpeg-core.wasm`,
      "application/wasm"
    )
  });

  loaded = true;
}

const status = document.getElementById("status");
const videoInput = document.getElementById("videoInput");
const exportButton = document.getElementById("exportButton");
videoInput.addEventListener("change", () => {
  exportButton.disabled = !videoInput.files.length;
});
exportButton.addEventListener("click", async () => {
  try {
    exportButton.disabled = true;
    status.textContent = "Video motoru hazırlanıyor...";

    await loadFFmpeg();

    const file = videoInput.files[0];
    if (!file) throw new Error("Önce video seçmelisin.");

    status.textContent = "Video MP4 olarak işleniyor...";

    await ffmpeg.writeFile("input", await fetchFile(file));

    await ffmpeg.exec([
      "-i", "input",
      "-c:v", "libx264",
      "-preset", "ultrafast",
      "-crf", "18",
      "-c:a", "aac",
      "-b:a", "192k",
      "output.mp4"
    ]);

    const data = await ffmpeg.readFile("output.mp4");
    const url = URL.createObjectURL(
      new Blob([data.buffer], { type: "video/mp4" })
    );

    const link = document.createElement("a");
    link.href = url;
    link.download = "wixzyy-export.mp4";
    link.click();

    status.textContent = "MP4 dışa aktarma tamamlandı!";
  } catch (error) {
    console.error("FFmpeg hatası:", error);
    status.textContent = "Hata: " + String(error);
  } finally {
    exportButton.disabled = false;
  }
});
