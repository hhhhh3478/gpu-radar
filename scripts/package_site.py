"""Publish only explicit public assets; never upload the repository root."""
from pathlib import Path
import shutil

ROOT = Path(__file__).resolve().parent.parent
dest = ROOT / '_site'
if dest.exists():
    shutil.rmtree(dest)
dest.mkdir()
for name in ('index.html', 'styles.css', 'app.js', 'affiliate_config.js', 'prices.json', 'prices_data.js', 'sitemap.xml', 'robots.txt'):
    shutil.copy2(ROOT / name, dest / name)
(dest / 'data').mkdir()
for path in (ROOT / 'data').glob('*.js'):
    shutil.copy2(path, dest / 'data' / path.name)
shutil.copytree(ROOT / 'seo', dest / 'seo')
print('Public asset package prepared in _site')
