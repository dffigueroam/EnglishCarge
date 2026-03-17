print("\nDETALLE DE wordfamily-a1.json:\n")
wordfamily_a1_path = os.path.join(wordfamily_path, "wordfamily-a1.json")
try:
    with open(wordfamily_a1_path, encoding="utf-8") as f:
        items = json.load(f)
    for i, entry in enumerate(items, 1):
        print(f"{i:2}. root: {entry.get('root', '')}, noun: {entry.get('noun', '')}, verb: {entry.get('verb', '')}, adj: {entry.get('adj', '')}, adv: {entry.get('adv', '')}")
except Exception as e:
    print(f"Error leyendo wordfamily-a1.json: {e}")

import json
import os

def count_items(data):
    """
    Cuenta elementos dentro del JSON de forma flexible
    """
    if isinstance(data, list):
        return len(data)
    if isinstance(data, dict):
        count = 0
        for key, value in data.items():
            if isinstance(value, list):
                count += len(value)
        return count
    return 0

def summarize_folder(folder_path):
    results = {}
    total = 0
    for file in os.listdir(folder_path):
        if file.endswith(".json"):
            path = os.path.join(folder_path, file)
            try:
                with open(path, encoding="utf-8") as f:
                    data = json.load(f)
                count = count_items(data)
                results[file] = count
                total += count
            except Exception as e:
                results[file] = f"Error: {e}"
    return results, total

# Summarize ../data
data_path = "../data"
results_data, total_data = summarize_folder(data_path)

# Summarize ../data/wordfamily
wordfamily_path = "../data/wordfamily"
results_wordfamily, total_wordfamily = summarize_folder(wordfamily_path)

print("\nRESUMEN DE CONTENIDO EN data\n")
for file, count in sorted(results_data.items()):
    print(f"{file:35} -> {count}")
print("TOTAL ELEMENTOS EN data:", total_data)

print("\nRESUMEN DE CONTENIDO EN wordfamily\n")
for file, count in sorted(results_wordfamily.items()):
    print(f"{file:35} -> {count}")
print("TOTAL ELEMENTOS EN wordfamily:", total_wordfamily)

print("\nTOTAL GENERAL:", total_data + total_wordfamily)