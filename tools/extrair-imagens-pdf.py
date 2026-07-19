"""Extrai as imagens embutidas do catálogo do fornecedor, por página."""
from pathlib import Path
from pypdf import PdfReader

PDF = Path('inspiracoes/CATÁLOGO PEÇAS 2026.pdf')
OUT = Path('inspiracoes/extraidas')
OUT.mkdir(exist_ok=True)

reader = PdfReader(PDF)
for num, page in enumerate(reader.pages, start=1):
    for idx, img in enumerate(page.images):
        ext = Path(img.name).suffix or '.png'
        destino = OUT / f'pag{num:02d}-{idx:02d}{ext}'
        destino.write_bytes(img.data)
        print(destino)
