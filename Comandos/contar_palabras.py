import json
import os

levels = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2', 'C3']
base_path = '../data/'
total = 0
results = {}

for level in levels:
    filename = f'vocabulary-data-{level}.json'
    path = os.path.join(base_path, filename)
    try:
        with open(path, encoding='utf-8') as f:
            data = json.load(f)
            count = len(data['vocabulary'])
            results[level] = count
            total += count
    except Exception as e:
        results[level] = f'Error: {e}'

for level in levels:
    print(f'{level}: {results[level]}')
print(f'Total palabras: {total}')