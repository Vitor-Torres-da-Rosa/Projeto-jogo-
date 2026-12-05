"""Gera jogo/arquivos.json com os arquivos das pastas do jogo.
Roda sozinho ao montar o app (GitHub Actions). Para rodar à mão:
    python3 ferramentas/gerar_lista.py
"""
import json, os
RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'jogo')
PASTAS = {'modelos': ('.glb',), 'texturas': ('.jpg', '.jpeg', '.png'), 'musica': ('.mp3', '.ogg'), 'vegetacao': ('.bin', '.jpg')}
lista = {}
for pasta, exts in PASTAS.items():
    p = os.path.join(RAIZ, pasta)
    lista[pasta] = sorted(f for f in os.listdir(p) if f.lower().endswith(exts)) if os.path.isdir(p) else []
with open(os.path.join(RAIZ, 'arquivos.json'), 'w', encoding='utf-8') as f:
    json.dump(lista, f, ensure_ascii=False, indent=1)
for pasta, fs in lista.items():
    print(f'{pasta}: {len(fs)} arquivo(s)')
