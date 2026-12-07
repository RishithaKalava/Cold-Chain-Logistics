import os
import zipfile

src_dir = 'cold_chain_logistics_tracker'
out_dir = 'public'
os.makedirs(out_dir, exist_ok=True)
zip_path = os.path.join(out_dir, 'cold_chain_logistics_tracker.zip')

with zipfile.ZipFile(zip_path, 'w', zipfile.ZIP_DEFLATED) as zipf:
    for root, dirs, files in os.walk(src_dir):
        for file in files:
            full_path = os.path.join(root, file)
            # Create archive with root folder cold_chain_logistics_tracker/...
            arcname = os.path.relpath(full_path, '.')
            zipf.write(full_path, arcname)

print(f"Archive created at {zip_path}, size={os.path.getsize(zip_path)} bytes")
