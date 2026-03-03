import json

# Leer el archivo
with open('data/vocabulary-data-A1.json', 'r', encoding='utf-8') as f:
    root = json.load(f)

data = root['vocabulary']

# Contar diferentes categorías
without_origin = []
with_origin = []
with_daily_life = []

for item in data:
    word = item.get('word', '')
    has_origin = 'origin' in item
    
    if 'meanings' in item and len(item['meanings']) > 0:
        has_daily_life = item['meanings'][0].get('context') == 'daily_life'
        if has_daily_life:
            with_daily_life.append(word)
    
    if not has_origin:
        without_origin.append(word)
    else:
        with_origin.append(word)

print(f"Total palabras: {len(data)}")
print(f"Palabras CON origin: {len(with_origin)}")
print(f"Palabras SIN origin: {len(without_origin)}")
print(f"Palabras con 'daily_life' context: {len(with_daily_life)}")

if without_origin:
    print(f"\nPrimeras 20 palabras SIN origin (necesitan mejora):")
    for i, word in enumerate(without_origin[:20], 1):
        print(f"{i}. {word}")
