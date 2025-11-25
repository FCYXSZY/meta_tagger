export const DEFAULT_BLACKLIST = "masterpiece, best quality, high quality, highres, 4k, 8k, abs, realistic, photorealistic, source_anime, source_cartoon, source_pony, rating_safe, rating_explicit, score_9, score_8_up, score_7_up, score_6_up";

export const DEFAULT_TRIGGER_WORD = "suzakudry";

export const GENERATED_HTML_TEMPLATE = (content: string) => `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Dataset Reference Report</title>
    <style>
        :root {
            --bg-color: #0f172a;
            --card-bg: #1e293b;
            --text-main: #f1f5f9;
            --text-muted: #94a3b8;
            --accent: #3b82f6;
            --code-bg: #020617;
        }
        body {
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
            background-color: var(--bg-color);
            color: var(--text-main);
            margin: 0;
            padding: 20px;
        }
        h1 { text-align: center; margin-bottom: 40px; color: var(--accent); }
        .grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
            gap: 24px;
            max-width: 1600px;
            margin: 0 auto;
        }
        .card {
            background-color: var(--card-bg);
            border-radius: 12px;
            overflow: hidden;
            border: 1px solid #334155;
            display: flex;
            flex-direction: column;
        }
        .img-container {
            width: 100%;
            height: 300px;
            background-color: #000;
            display: flex;
            align-items: center;
            justify-content: center;
            border-bottom: 1px solid #334155;
        }
        .img-container img {
            max-width: 100%;
            max-height: 100%;
            object-fit: contain;
        }
        .content {
            padding: 16px;
            flex: 1;
            display: flex;
            flex-direction: column;
        }
        .filename {
            font-size: 0.85rem;
            color: var(--text-muted);
            margin-bottom: 8px;
            font-family: monospace;
        }
        .tags-box {
            background-color: var(--code-bg);
            padding: 12px;
            border-radius: 6px;
            font-size: 0.9rem;
            line-height: 1.5;
            flex: 1;
            overflow-y: auto;
            max-height: 150px;
            white-space: pre-wrap;
            border: 1px solid #334155;
            position: relative;
        }
        .actions {
            margin-top: 12px;
            display: flex;
            justify-content: flex-end;
        }
        .btn-copy {
            background-color: var(--accent);
            color: white;
            border: none;
            padding: 6px 12px;
            border-radius: 4px;
            cursor: pointer;
            font-size: 0.85rem;
            transition: background 0.2s;
        }
        .btn-copy:hover {
            background-color: #2563eb;
        }
        .btn-copy.copied {
            background-color: #10b981;
        }
    </style>
</head>
<body>
    <h1>Dataset Reference</h1>
    <div class="grid">
        ${content}
    </div>
    <script>
        function copyToClipboard(btn, text) {
            navigator.clipboard.writeText(text).then(() => {
                const originalText = btn.innerText;
                btn.innerText = "Copied!";
                btn.classList.add('copied');
                setTimeout(() => {
                    btn.innerText = originalText;
                    btn.classList.remove('copied');
                }, 2000);
            });
        }
    </script>
</body>
</html>`;