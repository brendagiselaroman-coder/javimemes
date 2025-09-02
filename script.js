<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>JAVI MEMES</title>
  <style>
    :root {
      --bg: #0e0f1c;
      --fg: #f5f5f5;
      --accent: #ffb347; /* naranja suave */
      --shadow-light: rgba(255, 255, 255, 0.05);
      --shadow-dark: rgba(0, 0, 0, 0.6);
    }

    body {
      font-family: system-ui, sans-serif;
      background: var(--bg);
      color: var(--fg);
      display: flex;
      flex-direction: column;
      align-items: center;
      margin: 0;
      padding: 20px;
    }

    h1 {
      text-align: center;
      margin-bottom: 20px;
      color: var(--accent);
      font-size: 2.2em;
      font-weight: bold;
      text-shadow: 0px 0px 8px rgba(255, 179, 71, 0.6);
    }

    .row, .controls, .canvas-wrap {
      background: var(--bg);
      border-radius: 16px;
      box-shadow: -6px -6px 12px var(--shadow-light),
                  6px 6px 12px var(--shadow-dark);
      padding: 15px;
      margin: 10px;
      transition: all 0.3s ease-in-out;
    }

    input, select, button {
      background: var(--bg);
      border-radius: 12px;
      box-shadow: -6px -6px 12px var(--shadow-light),
                  6px 6px 12px var(--shadow-dark);
      border: none;
      color: var(--fg);
      padding: 8px 12px;
      margin: 5px;
      font-size: 14px;
      transition: all 0.2s ease-in-out;
    }

    button:hover, input:focus, select:focus {
      box-shadow: -2px -2px 6px var(--shadow-light),
                  2px 2px 6px var(--shadow-dark);
      outline: none;
    }

    button:active {
      box-shadow: inset -2px -2px 6px var(--shadow-light),
                  inset 2px 2px 6px var(--shadow-dark);
    }

    #memeCanvas {
      max-width: 100%;
      border-radius: 20px;
      display: block;
      background: #000;
    }

    .canvas-wrap {
      display: inline-block;
    }
  </style>
</head>
<body>
  <h1>🔥 JAVI MEMES 🔥</h1>

  <div class="controls">
    <div class="row">
      <label>Subir imagen: </label>
      <input type="file" id="imageLoader" accept="image/*">
    </div>

    <div class="row">
      <label>Texto superior: </label>
      <input type="text" id="topText" placeholder="Texto arriba">
      <label>Texto inferior: </label>
      <input type="text" id="bottomText" placeholder="Texto abajo">
    </div>

    <div class="row">
      <label>Color: </label>
      <input type="color" id="textColor" value="#ffffff">
      <label>Borde: </label>
      <input type="color" id="strokeColor" value="#000000">
    </div>

    <div class="row">
      <label>Sombra: </label>
      <input type="checkbox" id="shadowToggle"> Activar
    </div>

    <div class="row">
      <label>Stickers/Emoji: </label>
      <input type="text" id="emojiInput" placeholder="😎🔥😂">
      <button onclick="addSticker()">Añadir</button>
      <button id="deleteStickerBtn">Eliminar sticker seleccionado</button>
    </div>

    <div class="row">
      <button onclick="downloadMeme('png')">Descargar PNG</button>
      <button onclick="downloadMeme('jpg')">Descargar JPG</button>
      <button onclick="saveProject()">Guardar proyecto</button>
      <button onclick="loadProject()">Cargar proyecto</button>
    </div>
  </div>

  <div class="canvas-wrap">
    <canvas id="memeCanvas"></canvas>
  </div>

  <script>
    const canvas = document.getElementById('memeCanvas');
    const ctx = canvas.getContext('2d');
    let image = null;
    let stickers = [];
    let activeSticker = null;

    document.getElementById('imageLoader').addEventListener('change', handleImage, false);
    document.getElementById('topText').addEventListener('input', drawMeme);
    document.getElementById('bottomText').addEventListener('input', drawMeme);
    document.getElementById('textColor').addEventListener('input', drawMeme);
    document.getElementById('strokeColor').addEventListener('input', drawMeme);
    document.getElementById('shadowToggle').addEventListener('change', drawMeme);
    document.getElementById('deleteStickerBtn').addEventListener('click', deleteActiveSticker);

    function handleImage(e) {
      const reader = new FileReader();
      reader.onload = function(event) {
        image = new Image();
        image.onload = function() {
          canvas.width = image.width;
          canvas.height = image.height;
          drawMeme();
        }
        image.src = event.target.result;
      }
      reader.readAsDataURL(e.target.files[0]);
    }

    function drawMeme() {
      if (!image) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(image, 0, 0);

      const topText = document.getElementById('topText').value;
      const bottomText = document.getElementById('bottomText').value;
      const textColor = document.getElementById('textColor').value;
      const strokeColor = document.getElementById('strokeColor').value;
      const shadow = document.getElementById('shadowToggle').checked;

      ctx.fillStyle = textColor;
      ctx.strokeStyle = strokeColor;
      ctx.textAlign = 'center';
      ctx.lineWidth = 4;
      ctx.font = `${canvas.width / 10}px Impact`;
      ctx.textBaseline = 'top';

      if (shadow) {
        ctx.shadowColor = 'black';
        ctx.shadowBlur = 6;
        ctx.shadowOffsetX = 3;
        ctx.shadowOffsetY = 3;
      } else {
        ctx.shadowColor = 'transparent';
      }

      ctx.fillText(topText, canvas.width/2, 10);
      ctx.strokeText(topText, canvas.width/2, 10);

      ctx.textBaseline = 'bottom';
      ctx.fillText(bottomText, canvas.width/2, canvas.height - 10);
      ctx.strokeText(bottomText, canvas.width/2, canvas.height - 10);

      ctx.shadowColor = 'transparent';

      stickers.forEach(sticker => {
        ctx.save();
        ctx.translate(sticker.x, sticker.y);
        ctx.rotate(sticker.rotation);
        ctx.font = `${sticker.size}px serif`;
        ctx.fillText(sticker.char, 0, 0);
        ctx.restore();
      });
    }

    function addSticker() {
      const emoji = document.getElementById('emojiInput').value;
      if (!emoji) return;
      stickers.push({ char: emoji, x: canvas.width/2, y: canvas.height/2, size: 60, rotation: 0 });
      drawMeme();
    }

    function downloadMeme(format) {
      const link = document.createElement('a');
      link.download = `meme.${format}`;
      link.href = canvas.toDataURL(`image/${format}`);
      link.click();
    }

    function saveProject() {
      const project = {
        topText: document.getElementById('topText').value,
        bottomText: document.getElementById('bottomText').value,
        textColor: document.getElementById('textColor').value,
        strokeColor: document.getElementById('strokeColor').value,
        shadow: document.getElementById('shadowToggle').checked,
        stickers: stickers
      };
      localStorage.setItem('memeProject', JSON.stringify(project));
      alert('Proyecto guardado!');
    }

    function loadProject() {
      const project = JSON.parse(localStorage.getItem('memeProject'));
      if (!project) return alert('No hay proyecto guardado');

      document.getElementById('topText').value = project.topText;
      document.getElementById('bottomText').value = project.bottomText;
      document.getElementById('textColor').value = project.textColor;
      document.getElementById('strokeColor').value = project.strokeColor;
      document.getElementById('shadowToggle').checked = project.shadow;
      stickers = project.stickers;

      drawMeme();
    }

    canvas.addEventListener('mousedown', e => {
      const rect = canvas.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;

      activeSticker = stickers.find(st =>
        mouseX >= st.x - st.size/2 &&
        mouseX <= st.x + st.size/2 &&
        mouseY >= st.y - st.size/2 &&
        mouseY <= st.y + st.size/2
      );

      if (activeSticker) {
        canvas.addEventListener('mousemove', dragSticker);
      }
    });

    canvas.addEventListener('mouseup', () => {
      canvas.removeEventListener('mousemove', dragSticker);
    });

    canvas.addEventListener('wheel', e => {
      if (activeSticker) {
        if (e.shiftKey) {
          activeSticker.rotation += e.deltaY * -0.01;
        } else {
          activeSticker.size += e.deltaY * -0.05;
          if (activeSticker.size < 10) activeSticker.size = 10;
        }
        drawMeme();
      }
    });

    document.addEventListener('keydown', e => {
      if (e.key === 'Delete' && activeSticker) {
        deleteActiveSticker();
      }
    });

    function dragSticker(e) {
      const rect = canvas.getBoundingClientRect();
      activeSticker.x = e.clientX - rect.left;
      activeSticker.y = e.clientY - rect.top;
      drawMeme();
    }

    function deleteActiveSticker() {
      if (!activeSticker) return;
      stickers = stickers.filter(st => st !== activeSticker);
      activeSticker = null;
      drawMeme();
    }
  </script>
</body>
</html>
