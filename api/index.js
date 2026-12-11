const { IncomingForm } = require('formidable');
const fs = require('fs');

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const form = new IncomingForm({ maxFileSize: 5 * 1024 * 1024 });
    
    form.parse(req, (err, fields, files) => {
      if (err) return res.status(500).json({ error: 'Upload error: ' + err.message });

      const file = files.file ? (Array.isArray(files.file) ? files.file[0] : files.file) : null;
      if (!file) return res.status(400).json({ error: 'No file uploaded' });

      const code = fs.readFileSync(file.filepath, 'utf8');
      
      // تحويل الكود لرابط مباشر (Data URI) عشان يشتغل فوراً على Vercel
      const base64Code = Buffer.from(code).toString('base64');
      const rawUrl = `data:text/plain;base64,${base64Code}`;
      
      const loadstringCode = `loadstring(game:HttpGet("${rawUrl}", true))()`;

      res.status(200).json({
        success: true,
        url: rawUrl.substring(0, 100) + '... (Data URI)',
        code: loadstringCode
      });
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
