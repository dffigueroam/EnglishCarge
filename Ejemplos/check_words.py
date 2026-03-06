import json

with open('data/vocabulary-data-A1.json', 'r', encoding='utf-8') as f:
    root = json.load(f)

words = [w for w in root['vocabulary'] if w['word'] in ['die', 'sold', 'raising', 'loved', 'driving']]
for w in words:
    print(f"Word: {w['word']}")
    print(f"Has origin: {'origin' in w}")
    print("---")
