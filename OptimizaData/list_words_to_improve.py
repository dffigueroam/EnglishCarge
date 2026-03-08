import json

# Leer archivo JSON
with open('data/vocabulary-data-A1.json', 'r', encoding='utf-8') as f:
    root = json.load(f)

vocabulary = root['vocabulary']

# Filtrar palabras sin origin
words_without_origin = [w for w in vocabulary if 'origin' not in w]

print(f"Total palabras sin origin: {len(words_without_origin)}")
print("\nPrimeras 30 palabras para mejorar:")
for i, word in enumerate(words_without_origin[:30], 1):
    print(f"{i}. {word['word']} (pos: {word.get('pos', 'N/A')})")

# Guardar lista completa
with open('words_to_improve.txt', 'w', encoding='utf-8') as f:
    for word in words_without_origin:
        f.write(f"{word['word']}\n")

print(f"\nListado completo guardado en 'words_to_improve.txt'")
