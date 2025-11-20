import express from 'express';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';

const app = express();
app.use(express.json());

app.post('/', async (req, res) => {
  try {
    // 1. รับค่า text มาจาก n8n (ถ้าไม่ส่งมาใช้ค่า Default)
    const text = req.body.text || 'Hello World';

    // 2. สร้าง SVG (แก้ Design ตรง style ได้เลย)
    const svg = await satori(
      {
        type: 'div',
        props: {
          children: text,
          style: {
            display: 'flex', height: '100%', width: '100%',
            alignItems: 'center', justifyContent: 'center',
            fontSize: 80, backgroundColor: '#fff', color: '#000',
            backgroundImage: 'linear-gradient(to right, #ffecd2 0%, #fcb69f 100%)'
          },
        },
      },
      {
        width: 1200, height: 630,
        // โหลด Font ผ่าน URL (Satori บังคับต้องมี Font)
        fonts: [{
          name: 'Roboto',
          data: await fetch('https://github.com/google/fonts/raw/main/ofl/roboto/Roboto-Regular.ttf').then(r => r.arrayBuffer()),
          weight: 400, style: 'normal'
        }],
      }
    );

    // 3. แปลง SVG -> PNG และส่งกลับไป
    const resvg = new Resvg(svg);
    const pngBuffer = resvg.render().asPng();
    res.setHeader('Content-Type', 'image/png');
    res.send(pngBuffer);

  } catch (e) {
    console.error(e);
    res.status(500).send(e.message);
  }
});

app.listen(3000, () => console.log('Satori API Ready on port 3000'));