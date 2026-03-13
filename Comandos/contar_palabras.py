import json
import os

base_path = "../data"
total_items = 0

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


results = {}

for file in os.listdir(base_path):

    if file.endswith(".json"):

        path = os.path.join(base_path, file)

        try:
            with open(path, encoding="utf-8") as f:
                data = json.load(f)

            count = count_items(data)

            results[file] = count
            total_items += count

        except Exception as e:
            results[file] = f"Error: {e}"


print("\nRESUMEN DE CONTENIDO\n")

for file, count in sorted(results.items()):
    print(f"{file:35} -> {count}")

print("\nTOTAL ELEMENTOS:", total_items)
