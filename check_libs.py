try:
    import pdfplumber
    print("pdfplumber found")
except ImportError:
    print("pdfplumber not found")

try:
    import pypdf
    print("pypdf found")
except ImportError:
    print("pypdf not found")

import os
print(f"Current Dir: {os.getcwd()}")
